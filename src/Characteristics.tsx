import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Icon, SectionLabel } from './ui';

const traits = [
  {
    title: 'Altura',
    measure: 'Frequência · Hz',
    text: 'A altura é a perceção de um som como grave ou agudo. Quanto mais ciclos a fonte completa por segundo, maior é a frequência e mais agudo tende a soar o som.',
    examples: ['Contrabaixo · grave', 'Apito · agudo'],
  },
  {
    title: 'Intensidade',
    measure: 'Potência por área · W/m²',
    text: 'A intensidade mede a energia que atravessa uma unidade de área por segundo. No mesmo meio, cresce com o quadrado da amplitude de pressão. O nível sonoro exprime-se em decibéis (dB). A sonoridade percebida também depende da frequência e de quem ouve.',
    examples: ['Sussurro · menor amplitude', 'Conversa · maior amplitude'],
  },
  {
    title: 'Timbre',
    measure: 'Forma de onda · harmónicos',
    text: 'Um piano e uma guitarra podem tocar a mesma nota e soar diferentes. A proporção entre a fundamental e os harmónicos muda a forma da onda. A maneira como a nota começa e se extingue também contribui para o timbre.',
    examples: ['Piano · mesma nota', 'Guitarra · mesma nota'],
  },
  {
    title: 'Duração',
    measure: 'Tempo · s',
    text: 'A duração é o intervalo entre o início e o fim de um som. Um toque curto e um toque prolongado podem ter a mesma altura e a mesma intensidade.',
    examples: ['Toque curto', 'Toque prolongado'],
  },
];
function trace(index: number, second: boolean) {
  const points = [];
  for (let i = 0; i <= 420; i++) {
    const x = i / 420,
      phase = x * Math.PI * 2 * (index === 0 && second ? 13 : 4);
    let value = Math.sin(phase);
    if (index === 1 && !second) value *= 0.26;
    if (index === 2)
      value =
        (value +
          (second ? 0.55 : 0.18) * Math.sin(phase * 2) +
          (second ? 0.16 : 0.36) * Math.sin(phase * 3)) /
        1.45;
    if (index === 3)
      value =
        x < (second ? 0.86 : 0.29)
          ? Math.sin(phase * 2) * Math.min(1, x * 25, ((second ? 0.86 : 0.29) - x) * 25)
          : 0;
    points.push(`${i},${(30 - value * 22).toFixed(2)}`);
  }
  return points.join(' ');
}
export function Characteristics() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const selected = traits[active];
  return (
    <section
      className="chapter-section section-wrap"
      id="caracteristicas"
      aria-labelledby="traits-title"
    >
      <SectionLabel number="02">Características</SectionLabel>
      <h2 id="traits-title">
        O que distingue os sons<span>?</span>
      </h2>
      <div className="trait-layout">
        <div className="traits">
          {traits.map((t, i) => (
            <div key={t.title} className={'trait ' + (active === i ? 'selected' : '')}>
              <button
                onClick={() => setActive(i)}
                aria-expanded={active === i}
                aria-controls={'trait-detail-' + i}
              >
                <span className="trait-num">0{i + 1}</span>
                {t.title}
                <Icon name={active === i ? 'down' : 'plus'} size={18} />
              </button>
              <p id={'trait-detail-' + i} hidden={active !== i}>
                {t.text}
              </p>
            </div>
          ))}
        </div>
        <figure className="instrument comparison">
          <div className="figure-head">
            <span className="micro">
              FIG. 03 <i>/</i> {selected.measure}
            </span>
            <Icon name="bars" size={18} />
          </div>
          <motion.div
            key={active}
            initial={reduce ? false : { opacity: 0.4, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            className="compare-traces"
          >
            {selected.examples.map((e, i) => (
              <div key={e}>
                <strong>{e}</strong>
                <svg
                  viewBox="0 0 420 60"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={e + ', curva ilustrativa de pressão ao longo do tempo'}
                >
                  <path d="M0 30H420" stroke="#384158" strokeDasharray="3 4" />
                  <polyline
                    points={trace(active, i === 1)}
                    stroke={i ? '#ad91f9' : '#65e6ff'}
                    fill="none"
                    strokeWidth="1.8"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            ))}
          </motion.div>
          <figcaption className="figure-foot">
            Pressão relativa ao longo do tempo · exemplos ilustrativos
          </figcaption>
        </figure>
      </div>
      <div className="equations">
        <div>
          <span className="micro">PERÍODO</span>
          <strong>T = 1/f</strong>
          <p>A 440 Hz, cada ciclo demora cerca de 2,27 ms.</p>
        </div>
        <div>
          <span className="micro">COMPRIMENTO DE ONDA</span>
          <strong>λ = v/f</strong>
          <p>
            A distância entre duas compressões consecutivas é de cerca de 0,78 m a 440 Hz, no ar a 20 °C.
          </p>
        </div>
        <div>
          <span className="micro">VELOCIDADE</span>
          <strong>v = fλ</strong>
          <p>
            No ar a 20 °C, o som propaga-se a cerca de 343 m/s. A velocidade depende do meio e da
            temperatura.
          </p>
        </div>
      </div>
    </section>
  );
}
