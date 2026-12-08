import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
const base = process.env.BASE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--enable-unsafe-swiftshader'],
});
const errors = [];
async function openPage(viewport, reducedMotion = 'reduce', hash = '') {
  const page = await browser.newPage({ viewport, reducedMotion });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text());
  });
  await page.addInitScript(() => {
    const log = (window.audioLog = {
      contexts: 0,
      notes: [],
      stops: 0,
      frequencies: [],
      gains: [],
      spectra: [],
    });
    function observe(param, array) {
      const schedule = param.setTargetAtTime.bind(param);
      param.setTargetAtTime = (value, ...args) => {
        array.push(value);
        return schedule(value, ...args);
      };
    }
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor(...args) {
        super(...args);
        log.contexts++;
      }
      createOscillator() {
        const osc = super.createOscillator(),
          start = osc.start.bind(osc),
          stop = osc.stop.bind(osc);
        osc.start = (...args) => {
          log.notes.push(osc.frequency.value);
          return start(...args);
        };
        osc.stop = (...args) => {
          log.stops++;
          return stop(...args);
        };
        observe(osc.frequency, log.frequencies);
        return osc;
      }
      createGain() {
        const gain = super.createGain(),
          analyser = this.createAnalyser();
        analyser.fftSize = 4096;
        gain.connect(analyser);
        window.signal = () => {
          const data = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(data);
          const crossings = [];
          data.forEach((v, i) => {
            if (v > 0 && data[i - 1] <= 0) crossings.push(i);
          });
          return {
            peak: Math.max(...data),
            hz: ((crossings.length - 1) * this.sampleRate) / (crossings.at(-1) - crossings[0]),
          };
        };
        observe(gain.gain, log.gains);
        return gain;
      }
      createPeriodicWave(real, imag, options) {
        log.spectra.push([...imag]);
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
  const jump = (page, id, offset = 0) =>
    page.evaluate(
      ([id, offset]) =>
        scrollTo({
          top: document.getElementById(id).getBoundingClientRect().top + scrollY + offset,
          behavior: 'instant',
        }),
      [id, offset],
    );
  await desktop.locator('.story-stage.rendered canvas').waitFor();
  const crop = { x: 930, y: 380, width: 220, height: 150 };
  const frame = () => desktop.screenshot({ clip: crop });
  const first = await frame();
  await desktop.waitForTimeout(170);
  assert.ok(!first.equals(await frame()), 'partículas em movimento');
  await desktop.locator('.opening .motion-button').click();
  await desktop.waitForTimeout(220);
  const still = await frame();
  await desktop.waitForTimeout(200);
  assert.ok(still.equals(await frame()), 'pausa');
  await desktop.getByRole('link', { name: 'Explorar o som' }).click();
  await desktop.waitForURL('**/#fundamentals');
  await jump(desktop, 'inicio', 530);
  await desktop.waitForTimeout(120);
  assert.equal(
    await desktop.locator('.story-stage').evaluate((el) => Math.round(el.getBoundingClientRect().top)),
    0,
  );
  assert.ok(!still.equals(await frame()), 'câmara ligada ao scroll mesmo em pausa');
  await jump(desktop, 'propagacao');
  await desktop.waitForTimeout(250);
  const before = await frame();
  await desktop.getByRole('button', { name: 'Avançar um passo' }).click();
  await desktop.waitForTimeout(180);
  assert.ok(!before.equals(await frame()), 'propagação manual');
  const traces = new Set();
  for (let i = 0; i < 4; i++) {
    await jump(desktop, 'traco-' + i);
    await desktop.waitForTimeout(100);
    traces.add(await desktop.locator('.traits-figure svg path').last().getAttribute('d'));
  }
  assert.equal(traces.size, 4);
  await desktop.locator('#caracteristicas summary').click();
  assert.ok(await desktop.getByText('v = fλ').isVisible());
  assert.equal(await desktop.evaluate(() => audioLog.contexts), 0);
  passed('Campo WebGL animado, pausa, pinning, avanço manual e quatro transformações do traço');
  const lab = desktop.locator('#laboratorio'),
    freq = lab.getByLabel('Frequência', { exact: true }),
    volume = lab.getByLabel('Volume', { exact: true });
  await jump(desktop, 'laboratorio', -76);
  await lab.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await desktop.waitForFunction(() => window.signal?.().peak > 0.001);
  await desktop.waitForTimeout(1700);
  assert.ok(Math.abs((await desktop.evaluate(() => signal())).hz - 440) < 4);
  const box = await freq.boundingBox();
  await desktop.mouse.move(box.x + box.width * 0.18, box.y + box.height / 2);
  await desktop.mouse.down();
  await desktop.mouse.move(box.x + box.width * 0.61, box.y + box.height / 2, { steps: 14 });
  await desktop.waitForTimeout(180);
  const hz = Number(await freq.inputValue()),
    heard = await desktop.evaluate(() => signal());
  assert.ok(
    hz > 900 && Math.abs(heard.hz - hz) < 6 && heard.peak > 0.001,
    'frequência muda durante o arrastamento',
  );
  await desktop.mouse.up();
  await volume.fill('70');
  await desktop.waitForTimeout(160);
  assert.ok((await desktop.evaluate(() => signal())).peak > heard.peak * 2);
  await freq.fill('440');
  await lab.locator('summary').click();
  for (const [i, title] of ['Sinusoidal', 'Triangular', 'Quadrada', 'Dente de serra'].entries()) {
    await lab.getByRole('button', { name: title, exact: true }).click();
    const bars = await lab
      .locator('.bar-well i')
      .evaluateAll((nodes) => nodes.map((el) => parseFloat(el.style.height)));
    assert.equal(bars[0], 100);
    assert.equal(bars[1], i === 3 ? 50 : 0);
    assert.ok(Math.abs(bars[2] - [0, 100 / 9, 100 / 3, 100 / 3][i]) < 0.01);
    if (i > 0) {
      const coeff = await desktop.evaluate(() => audioLog.spectra.at(-1));
      assert.equal(coeff[1], 1);
      assert.equal(coeff[2], i === 3 ? -0.5 : 0);
      assert.ok(Math.abs(coeff[3] - (i === 1 ? -1 / 9 : 1 / 3)) < 0.00001);
    }
  }
  for (const endpoint of ['100', '2000']) {
    await freq.fill(endpoint);
    assert.equal(await desktop.evaluate(() => audioLog.frequencies.at(-1)), Number(endpoint));
  }
  await lab.getByRole('button', { name: 'Silenciar', exact: true }).click();
  await desktop.waitForTimeout(250);
  assert.ok((await desktop.evaluate(() => signal())).peak < 0.00005);
  await lab.getByRole('button', { name: 'Ativar áudio' }).click();
  await jump(desktop, 'revisao');
  await desktop.waitForFunction(() => signal().peak > 0.001);
  assert.deepEqual(
    await desktop.evaluate(() => [audioLog.contexts, audioLog.notes.length, audioLog.stops]),
    [1, 1, 0],
  );
  const stop = desktop.getByRole('button', { name: 'Parar som', exact: true });
  assert.ok((await stop.boundingBox()).y < 80);
  await stop.click();
  await desktop.waitForTimeout(180);
  assert.equal(await desktop.evaluate(() => signal().peak), 0);
  await lab.getByRole('button', { name: 'Iniciar', exact: true }).click();
  await desktop.waitForFunction(() => audioLog.notes.length === 2);
  await desktop.evaluate(() => dispatchEvent(new Event('pagehide')));
  assert.deepEqual(await desktop.evaluate(() => [audioLog.contexts, audioLog.stops]), [1, 2]);
  assert.ok(
    await desktop.evaluate(() => Math.max(...audioLog.gains) <= 0.026 && audioLog.gains.includes(0)),
  );
  passed(
    'Web Audio medido com AnalyserNode durante o arrasto, ganho, quatro timbres, mute, paragem global e saída da página',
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
  await desktop.close();
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [390, 844],
    [320, 640],
  ]) {
    const p = await openPage({ width, height }, 'reduce', '#fundamentals');
    const top = await p.locator('#fundamentals').evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(top >= -1 && top < 90, 'âncora direta ' + top);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    await p.goto('about:blank');
    await p.goto(base, { waitUntil: 'networkidle' });
    await p.keyboard.press('Tab');
    assert.ok(
      await p
        .locator('.skip')
        .evaluate((el) => el === document.activeElement && el.matches(':focus-visible')),
    );
    await p.locator('.story-stage.rendered').waitFor();
    assert.equal(await p.locator('.opening .motion-button').count(), 0);
    const clip = { x: width * 0.25, y: height * 0.4, width: 110, height: 96 };
    const still = await p.screenshot({ clip });
    await p.waitForTimeout(220);
    assert.ok(still.equals(await p.screenshot({ clip })), 'movimento reduzido');
    if (width === 390) {
      const menu = p.locator('.index-button');
      await menu.click();
      await p.keyboard.press('Escape');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      await p.keyboard.press('Enter');
      await p.locator('#chapters a[href="#espetro"]').click();
      await p.waitForURL('**/#espetro');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      await audit(p);
    }
    await p.close();
  }
  const fallback = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.startsWith('webgl')) return null;
      return original.call(this, type, ...args);
    };
  });
  await fallback.goto(base, { waitUntil: 'networkidle' });
  assert.equal(await fallback.locator('.story-stage canvas').count(), 0);
  assert.ok(await fallback.locator('.scene-diagram').isVisible());
  await jump(fallback, 'propagacao');
  const dot = fallback.locator('.diagram-marker'),
    start = await dot.getAttribute('cx');
  await fallback.getByRole('button', { name: 'Avançar um passo' }).click();
  await fallback.waitForFunction(
    (value) => document.querySelector('.diagram-marker').getAttribute('cx') !== value,
    start,
  );
  await fallback.close();
  const plain = await browser.newPage({ javaScriptEnabled: false });
  await plain.goto(base);
  assert.ok(await plain.getByRole('heading', { name: 'Ver. Ouvir. Compreender.' }).isVisible());
  assert.ok(await plain.getByRole('link', { name: 'Explorar o som' }).isVisible());
  await plain.close();
  assert.deepEqual(errors, []);
  passed(
    'Teclado, menu, âncoras diretas, 320–1440 px, movimento reduzido, composição sem WebGL e HTML inicial sem JavaScript. Axe desktop e móvel sem violações detetadas.',
  );
} finally {
  await browser.close();
}
