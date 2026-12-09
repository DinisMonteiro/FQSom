import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SectionLabel, format } from '../ui';

const examples = [
  { title: 'Elefante', hz: 15 },
  { title: 'Voz humana', hz: 220 },
  { title: 'Morcego', hz: 40000 },
  { title: 'Ecografia', hz: 1000000 },
];
const bands = ['Infrassons', 'Audíveis', 'Ultrassons'];
const notes = [
  'Algumas vocalizações dos elefantes têm componentes abaixo de 20 Hz. Mesmo quando o ouvido humano não as deteta, estas ondas transportam energia.',
  'A fala humana inclui uma frequência fundamental e muitos harmónicos nesta banda. O intervalo audível varia de pessoa para pessoa e tende a estreitar-se com a idade.',
  'Muitos morcegos localizam presas pelo eco dos ultrassons que emitem. Na ecografia, os ecos de impulsos com frequências da ordem dos megahertz ajudam a formar imagens do interior do corpo.',
];
const hzLabel = (f: number) =>
  f === 1000000 ? '1 MHz' : f >= 1000 ? format(f / 1000, 2) + ' kHz' : format(f) + ' Hz';
const position = (hz: number) => (Math.log10(hz) / 6) * 100;
function frequencyAt(tick: number) {
  if (tick === Math.round(Math.log10(20000) * 1000)) return 20000;
  return Math.round(10 ** (tick / 1000));
}
export function Spectrum() {
  const [hz, setHz] = useState(440);
  const scale = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        scale.current,
        { clipPath: 'inset(0 100% 0 0)' },
        {
          clipPath: 'inset(0 0% 0 0)',
          ease: 'none',
          scrollTrigger: { trigger: scale.current, start: 'top 97%', end: 'top 65%', scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, []);
  const band = hz < 20 ? 0 : hz <= 20000 ? 1 : 2;
  return (
    <section
      className="chapter-section section-wrap spectrum"
      id="espetro"
      aria-labelledby="spectrum-title"
    >
      <SectionLabel number="05">Audição</SectionLabel>
      <div className="spectrum-intro">
        <h2 id="spectrum-title">
          Espetro sonoro<span>.</span>
        </h2>
        <div className="spectrum-heading">
          <span className="micro">ESCALA LOGARÍTMICA</span>
          <output htmlFor="spectrum-cursor">{hzLabel(hz)}</output>
        </div>
      </div>
      <div className="spectrum-board">
        <div className="spectrum-scale">
          <div ref={scale} className="band-strip" aria-hidden="true">
            {bands.map((b, i) => (
              <i key={b} style={{ width: [position(20), 50, 100 - position(20000)][i] + '%' }} />
            ))}
          </div>
          <div className="band-marker" style={{ left: position(hz) + '%' }} />
          <input
            id="spectrum-cursor"
            aria-label="Frequência no espetro sonoro"
            aria-valuetext={hzLabel(hz) + ', ' + bands[band]}
            type="range"
            min="0"
            max="6000"
            step="1"
            value={Math.round(Math.log10(hz) * 1000)}
            onChange={(e) => setHz(frequencyAt(Number(e.target.value)))}
            onKeyDown={(e) => {
              if (
                e.key === 'ArrowRight' ||
                e.key === 'ArrowUp' ||
                e.key === 'ArrowLeft' ||
                e.key === 'ArrowDown'
              ) {
                e.preventDefault();
                const direction = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1;
                setHz((v) =>
                  Math.max(1, Math.min(1000000, v + direction * Math.max(1, Math.round(v * 0.01)))),
                );
              }
            }}
          />
        </div>
        <div className="band-labels" aria-hidden="true">
          <span>Infrassons</span>
          <span>Audíveis</span>
          <span>Ultrassons</span>
        </div>
        <div className="scale-ticks">
          <span>1 Hz</span>
          <span style={{ left: position(20) + '%' }}>20 Hz</span>
          <span style={{ left: position(20000) + '%' }}>20 kHz</span>
          <span>1 MHz</span>
        </div>
        <div className="examples">
          <span className="micro">EXEMPLOS</span>
          {examples.map((ex) => (
            <button key={ex.title} aria-pressed={ex.hz === hz} onClick={() => setHz(ex.hz)}>
              {ex.title}
            </button>
          ))}
        </div>
        <p className="scale-note">
          Desloca o cursor para explorar as três bandas. Num jovem saudável, o intervalo audível vai
          aproximadamente de 20 Hz a 20 kHz. Os infrassons e os ultrassons são habitualmente inaudíveis
          para os humanos.
        </p>
      </div>
      <div className="observation" aria-live="polite">
        <span className="micro">
          {bands[band]} <br />
          <small>Simulação visual</small>
        </span>
        <p>{notes[band]}</p>
      </div>
      <details className="text-detail">
        <summary>
          Como se lê um espetro?<span aria-hidden="true">+</span>
        </summary>
        <p>
          Nesta escala, distâncias iguais correspondem a razões iguais entre frequências. As três bandas
          classificam ondas mecânicas sonoras. O espetro eletromagnético classifica radiação, como a luz.
        </p>
        <p>
          No laboratório de timbre, o espetro de amplitude mostra as componentes de <em>um único som</em>{' '}
          em função da frequência. Num espectrograma, o eixo horizontal representa o tempo, o vertical a
          frequência e a cor indica a intensidade.
        </p>
        <a className="text-link" href="#laboratorio">
          Experimentar no laboratório ↓
        </a>
      </details>
    </section>
  );
}
