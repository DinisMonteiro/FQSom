import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
const base = process.env.BASE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
const errors = [];
async function openPage(viewport, reducedMotion = 'reduce', hash = '') {
  const page = await browser.newPage({ viewport, reducedMotion });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text());
  });
  // Os nós de áudio são reais. Os contadores observam apenas a sua criação e parâmetros.
  await page.addInitScript(() => {
    window.audioLog = { contexts: 0, notes: [], gains: [], spectra: [] };
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor(...args) {
        super(...args);
        window.audioLog.contexts++;
      }
      createOscillator() {
        const node = super.createOscillator(),
          start = node.start.bind(node);
        node.start = (...args) => {
          window.audioLog.notes.push({ type: node.type, hz: node.frequency.value });
          return start(...args);
        };
        return node;
      }
      createGain() {
        const node = super.createGain(),
          ramp = node.gain.linearRampToValueAtTime.bind(node.gain);
        node.gain.linearRampToValueAtTime = (value, time) => {
          window.audioLog.gains.push(value);
          return ramp(value, time);
        };
        return node;
      }
      createPeriodicWave(real, imag, options) {
        window.audioLog.spectra.push(Array.from(imag));
        return super.createPeriodicWave(real, imag, options);
      }
    };
  });
  await page.goto(base + '/' + hash, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}
async function audit(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () =>
    (
      await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
    ).violations.map((v) => ({ id: v.id, elements: v.nodes.map((n) => n.target) })),
  );
  assert.deepEqual(violations, [], 'axe-core');
}
const passed = (text) => console.log('OK · ' + text);
try {
  const response = await fetch(base + '/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
  passed('Servidor e /api/health');
  const desktop = await openPage({ width: 1440, height: 900 }, 'no-preference');
  const canvas = desktop.locator('.field-plot canvas');
  const frame = () => canvas.evaluate((c) => c.toDataURL());
  const firstFrame = await frame();
  await desktop.waitForTimeout(170);
  assert.notEqual(await frame(), firstFrame);
  await desktop.getByRole('button', { name: 'Pausar animação da onda' }).click();
  const still = await frame();
  await desktop.waitForTimeout(180);
  assert.equal(await frame(), still);
  await desktop.getByRole('button', { name: 'Retomar animação da onda' }).click();
  await desktop.waitForTimeout(180);
  assert.notEqual(await frame(), still);
  passed('Onda animada, pausa e retoma');
  assert.equal(await desktop.evaluate(() => audioLog.contexts), 0);
  await desktop.locator('.listen').click();
  await desktop.getByRole('button', { name: 'Parar exemplo' }).waitFor();
  await desktop.locator('.listen').click();
  assert.equal(await desktop.evaluate(() => audioLog.notes[0].hz), 440);
  await desktop.getByRole('link', { name: 'Explorar o som' }).click();
  await desktop.waitForURL('**/#fundamentals');
  await desktop.getByRole('button', { name: 'Pausar propagação' }).click();
  const air = desktop.locator('.air-plot canvas'),
    beforeStep = await air.evaluate((c) => c.toDataURL());
  await desktop.getByRole('button', { name: 'Avançar um passo na propagação' }).click();
  assert.notEqual(await air.evaluate((c) => c.toDataURL()), beforeStep);
  passed('Entrada por âncora e avanço manual das partículas');
  for (const [index, title] of ['Altura', 'Intensidade', 'Timbre', 'Duração'].entries()) {
    const tab = desktop.locator('.trait button').nth(index);
    await tab.click();
    assert.equal(await tab.getAttribute('aria-expanded'), 'true');
    assert.ok(await desktop.locator('#trait-detail-' + index).isVisible(), title);
  }
  const lab = desktop.locator('#laboratorio'),
    freq = lab.getByLabel('Frequência', { exact: true });
  const amp = lab.getByLabel('Amplitude relativa', { exact: true });
  await freq.fill('100');
  await freq.press('ArrowRight');
  assert.equal(await freq.inputValue(), '101');
  await amp.fill('0');
  assert.ok(await lab.getByRole('button', { name: 'Ouvir exemplo' }).isDisabled());
  await amp.fill('100');
  await lab.getByRole('button', { name: 'Timbre', exact: true }).click();
  for (const [index, title] of ['Senoidal', 'Triangular', 'Quadrada'].entries()) {
    await freq.fill('440');
    await lab.getByRole('button', { name: title, exact: true }).click();
    const bars = await lab
      .locator('.bar-well i')
      .evaluateAll((nodes) => nodes.map((el) => parseFloat(el.style.height)));
    assert.equal(bars[0], 100);
    assert.equal(bars[1], 0);
    assert.ok(Math.abs(bars[2] - [0, 100 / 9, 100 / 3][index]) < 0.01);
    await lab.getByRole('button', { name: 'Ouvir exemplo' }).click();
    await lab.getByRole('button', { name: 'Parar exemplo' }).waitFor();
    assert.deepEqual(await desktop.evaluate(() => audioLog.notes.at(-1)), {
      hz: 440,
      type: index === 0 ? 'sine' : 'custom',
    });
    if (index > 0) {
      const partials = await desktop.evaluate(() => audioLog.spectra.at(-1));
      assert.equal(partials[1], 1);
      assert.equal(partials[2], 0);
      assert.ok(Math.abs(partials[3] - (index === 1 ? -1 / 9 : 1 / 3)) < 0.00001);
      assert.ok((partials.length - 1) * 440 <= 2000);
    }
    await lab.getByRole('button', { name: 'Parar exemplo' }).click();
  }
  for (const hz of [100, 2000]) {
    await freq.fill(String(hz));
    await lab.getByRole('button', { name: 'Ouvir exemplo' }).click();
    await lab.getByRole('button', { name: 'Parar exemplo' }).waitFor();
    assert.equal(await desktop.evaluate(() => audioLog.notes.at(-1).hz), hz);
    await lab.getByRole('button', { name: 'Ouvir exemplo' }).waitFor({ timeout: 3000 });
  }
  await lab.getByRole('button', { name: 'Ouvir exemplo' }).click();
  await lab.getByRole('button', { name: 'Silenciar áudio' }).click();
  assert.ok(await lab.getByRole('button', { name: 'Ouvir exemplo' }).isDisabled());
  await lab.getByRole('button', { name: 'Ativar áudio' }).click();
  await lab.getByRole('button', { name: 'Ouvir exemplo' }).click();
  await lab.getByRole('button', { name: 'Parar exemplo' }).waitFor();
  await desktop.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await lab.getByRole('button', { name: 'Ouvir exemplo' }).waitFor();
  assert.ok(
    await desktop.evaluate(() => Math.max(...audioLog.gains) <= 0.026 && audioLog.gains.includes(0)),
  );
  passed(
    'Quatro características, três timbres, harmónicos, sliders, áudio explícito de 100–2000 Hz, ganho, fim automático, stop, mute e pagehide',
  );
  const spec = desktop.locator('#espetro'),
    cursor = spec.getByRole('slider');
  const notesBefore = await desktop.evaluate(() => audioLog.notes.length);
  for (const [name, text] of [
    ['Elefante', 'Infrassons'],
    ['Voz humana', 'Audíveis'],
    ['Morcego', 'Ultrassons'],
    ['Ecografia', 'Ultrassons'],
  ]) {
    await spec.getByRole('button', { name, exact: true }).click();
    assert.ok((await cursor.getAttribute('aria-valuetext')).includes(text));
  }
  for (const [tick, text] of [
    ['1279', 'Infrassons'],
    ['1301', '20 Hz, Audíveis'],
    ['4301', '20 kHz, Audíveis'],
    ['4302', 'Ultrassons'],
  ]) {
    await cursor.fill(tick);
    assert.ok((await cursor.getAttribute('aria-valuetext')).includes(text), text);
  }
  await cursor.press('Home');
  assert.equal(await cursor.getAttribute('aria-valuetext'), '1 Hz, Infrassons');
  await cursor.press('ArrowRight');
  assert.equal(await cursor.getAttribute('aria-valuetext'), '2 Hz, Infrassons');
  assert.equal(await desktop.evaluate(() => audioLog.notes.length), notesBefore);
  await spec.locator('summary').click();
  assert.ok(await spec.getByText('Num espectrograma', { exact: false }).isVisible());
  passed('Bandas, fronteiras de 20 Hz e 20 kHz, exemplos e simulação silenciosa');
  const quiz = desktop.locator('#quiz');
  for (const [i, choice] of [1, 0, 2, 1, 0].entries()) {
    await quiz.locator('.answers button').nth(choice).click();
    assert.ok(await quiz.locator('.feedback').isVisible());
    await quiz.getByRole('button', { name: i === 4 ? 'Ver resultado' : 'Pergunta seguinte' }).click();
  }
  assert.ok(await quiz.getByRole('heading', { name: 'Acertaste em 4 de 5.' }).isVisible());
  await quiz.getByRole('button', { name: 'Repetir o quiz' }).click();
  assert.equal(await quiz.locator('.answers button:enabled').count(), 3);
  for (const name of ['Glossário', 'Fontes científicas'])
    await desktop.locator('summary').filter({ hasText: name }).click();
  assert.equal(await desktop.locator('.sources a').count(), 6);
  passed('Quiz com resposta correta e incorreta, pontuação, reinício, glossário e seis fontes');
  await audit(desktop);
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [390, 844],
    [320, 640],
  ]) {
    const page = await openPage({ width, height }, 'reduce', '#fundamentals');
    const top = await page.locator('#fundamentals').evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(top >= 59 && top < 90, 'âncora direta: ' + top);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.goto('about:blank');
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.locator('.skip').waitFor({ state: 'attached' });
    await page.keyboard.press('Tab');
    assert.ok(
      await page
        .locator('.skip')
        .evaluate((el) => el === document.activeElement && el.matches(':focus-visible')),
    );
    const wave = page.locator('.field-plot canvas');
    const start = await wave.evaluate((c) => c.toDataURL());
    await page.waitForTimeout(200);
    assert.equal(await wave.evaluate((c) => c.toDataURL()), start);
    if (width === 390) {
      await page.getByRole('button', { name: 'Abrir menu' }).click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.mobile-menu').getAttribute('aria-expanded'), 'false');
      await page.keyboard.press('Enter');
      await page.locator('#chapters a[href="#espetro"]').click();
      await page.waitForURL('**/#espetro');
      assert.equal(await page.locator('.mobile-menu').getAttribute('aria-expanded'), 'false');
      await audit(page);
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
  passed(
    'Âncoras diretas, teclado, menu móvel, movimento reduzido, larguras de 320 a 1440 px, auditorias axe em desktop e telemóvel e consola sem erros',
  );
} finally {
  await browser.close();
}
