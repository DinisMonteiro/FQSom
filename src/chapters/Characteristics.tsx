import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Icon, SectionLabel } from '../ui';
const traits = [
  {
    name: 'Altura',
    measure: 'Frequência',
    example: 'Contrabaixo → apito',
    text: 'Uma nota grave tem menos ciclos por segundo do que uma aguda. A altura é a forma como percebemos a frequência, medida em hertz (Hz).',
  },
  {
    name: 'Intensidade',
    measure: 'Amplitude',
    example: 'Sussurro → conversa',
    text: 'Uma oscilação de pressão maior transporta mais energia. A intensidade é a potência por unidade de área (W/m²). O nível sonoro exprime-se em decibéis. A sonoridade percebida também depende da frequência e de quem ouve.',
  },
  {
    name: 'Timbre',
    measure: 'Composição harmónica',
    example: 'Piano → guitarra',
    text: 'Mesmo a tocar a mesma nota, o piano e a guitarra soam diferentes. A proporção entre os harmónicos muda o contorno da onda. O ataque e o desaparecimento da nota também contribuem para o timbre.',
  },
  {
    name: 'Duração',
    measure: 'Intervalo de tempo',
    example: 'Toque curto → toque prolongado',
    text: 'A duração é o tempo entre o início e o fim de um som. Um toque pode prolongar-se mantendo a mesma altura e a mesma intensidade.',
  },
];
function point(kind: number, t: number, x: number) {
  const phase = x * Math.PI * 2;
  if (kind === 0) return 0.6 * Math.sin(phase * (2 + 5 * t));
  if (kind === 1) return (0.24 + 0.61 * t) * Math.sin(phase * 4);
  if (kind === 2)
    return (
      (0.7 * (Math.sin(phase * 4) + 0.44 * t * Math.sin(phase * 12) + 0.26 * t * Math.sin(phase * 20))) /
      (1 + 0.42 * t)
    );
  const end = 0.26 + 0.69 * t;
  return 0.72 * Math.sin(phase * 6) * Math.max(0, Math.min(1, x * 38, (end - x) * 38));
}
function pathAt(p: number) {
  const i = Math.min(3, Math.floor(p)),
    local = Math.min(1, (p - i) / 0.82),
    blend = Math.max(0, (p - i - 0.82) / 0.18);
  let d = '';
  for (let n = 0; n <= 420; n++) {
    const x = n / 420;
    const value = point(i, local, x) * (1 - blend) + point(Math.min(3, i + 1), 0, x) * blend;
    d += (n ? ' L' : 'M') + (x * 620).toFixed(1) + ' ' + (90 - 82 * value).toFixed(2);
  }
  return d;
}
export function Characteristics() {
  const content = useRef<HTMLDivElement>(null),
    trace = useRef<SVGPathElement>(null),
    [index, setIndex] = useState(0);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = content.current!,
      notes = [...el.querySelectorAll<HTMLElement>('.trait-note')];
    const update = () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const focus = innerHeight * (innerWidth <= 700 ? 0.68 : 0.51);
      let i = 0;
      notes.forEach((note, n) => {
        if (note.getBoundingClientRect().top <= focus) i = n;
      });
      const rect = notes[i].getBoundingClientRect(),
        fraction = Math.max(0, Math.min(0.999, (focus - rect.top) / rect.height));
      setIndex(i);
      trace.current?.setAttribute('d', pathAt(i + (reduced ? 0.65 : fraction)));
    };
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onRefresh: update,
      onUpdate: update,
    });
    update();
    return () => trigger.kill();
  }, []);
  return (
    <section id="caracteristicas" className="chapter-section section-wrap">
      <SectionLabel number="04">Características</SectionLabel>
      <h2>O que distingue os sons?</h2>
      <div className="traits-story" ref={content}>
        <figure className="traits-figure">
          <div className="figure-head">
            <span>{traits[index].measure}</span>
            <span className="mono">0{index + 1} / 04</span>
          </div>
          <svg
            viewBox="0 0 620 180"
            preserveAspectRatio="none"
            role="img"
            aria-label={'Variação da pressão ao longo do tempo, ' + traits[index].name.toLowerCase()}
          >
            {[12, 51, 90, 129, 168].map((y) => (
              <path
                key={y}
                d={'M0 ' + y + 'h620'}
                stroke="#353832"
                strokeDasharray={y === 90 ? undefined : '2 6'}
              />
            ))}
            <path
              ref={trace}
              d={pathAt(0)}
              fill="none"
              stroke="#d3dec1"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <figcaption className="figure-foot">
            Pressão relativa ao longo do tempo · escala ilustrativa
          </figcaption>
          <nav className="trait-links" aria-label="Características">
            {traits.map((t, i) => (
              <a key={t.name} href={'#traco-' + i} aria-current={i === index ? 'step' : undefined}>
                {t.name}
              </a>
            ))}
          </nav>
        </figure>
        <div>
          {traits.map((t, i) => (
            <article className="trait-note" id={'traco-' + i} key={t.name}>
              <span className="mono">0{i + 1} / 04</span>
              <h3>{t.name}</h3>
              <p className="trait-example">{t.example}</p>
              <p>{t.text}</p>
            </article>
          ))}
        </div>
      </div>
      <details className="text-detail">
        <summary>
          Período, velocidade e comprimento de onda <span>+</span>
        </summary>
        <div className="formulae">
          <div>
            <h3>T = 1/f</h3>
            <p>A 440 Hz, cada ciclo demora cerca de 2,27 ms.</p>
          </div>
          <div>
            <h3>v = fλ</h3>
            <p>
              No ar a 20 °C, o som propaga-se a cerca de 343 m/s. A 440 Hz, o comprimento de onda é de
              343/440 ≈ 0,78 m entre duas compressões consecutivas.
            </p>
          </div>
        </div>
      </details>
      <a className="text-link" href="#espetro">
        Explorar o espetro <Icon name="down" size={14} />
      </a>
    </section>
  );
}
