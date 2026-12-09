import { useRef, useState } from 'react';
import { Icon, SectionLabel } from '../ui';

const questions = [
  {
    q: 'O que acontece às partículas de ar quando uma onda sonora passa?',
    a: [
      'Viajam com a onda até ao ouvido.',
      'Oscilam na direção em que a onda se propaga.',
      'Oscilam apenas na vertical.',
    ],
    correct: 1,
    why: 'No ar, o som é longitudinal. Cada partícula oscila perto da sua posição de equilíbrio, enquanto a perturbação avança.',
  },
  {
    q: 'Ao duplicar a frequência de um som puro, o que acontece ao período?',
    a: ['Reduz-se para metade.', 'Duplica.', 'Mantém-se constante.'],
    correct: 0,
    why: 'Como T = 1/f, uma frequência duas vezes maior significa que cada ciclo demora metade do tempo.',
  },
  {
    q: 'Como distingues um piano de uma guitarra a tocar a mesma nota?',
    a: ['Pela velocidade do som no ar.', 'Apenas pela frequência fundamental.', 'Pelo timbre.'],
    correct: 2,
    why: 'As amplitudes dos harmónicos e a evolução de cada nota ao longo do tempo dão aos instrumentos timbres diferentes.',
  },
  {
    q: 'Em que banda se encontra uma vibração de 40 kHz?',
    a: ['Infrassons.', 'Ultrassons.', 'Banda audível humana.'],
    correct: 1,
    why: '40 kHz correspondem a 40 000 Hz, acima do limite superior aproximado de 20 000 Hz da audição humana.',
  },
  {
    q: 'Que grandeza mede a energia sonora que atravessa uma unidade de área por segundo?',
    a: ['A duração.', 'A altura.', 'A intensidade.'],
    correct: 2,
    why: 'A intensidade é a potência sonora por unidade de área e mede-se em W/m². O nível de intensidade exprime-se em decibéis.',
  },
];
const terms = [
  [
    'Amplitude',
    'Valor máximo da variação de uma grandeza, como a pressão, relativamente ao equilíbrio.',
  ],
  ['Comprimento de onda (λ)', 'Distância entre dois pontos consecutivos na mesma fase da onda.'],
  ['Frequência (f)', 'Número de ciclos por segundo, medido em hertz (Hz).'],
  [
    'Fundamental e harmónicos',
    'A fundamental é a frequência de repetição de um som periódico. Os harmónicos têm frequências que são múltiplos inteiros da fundamental.',
  ],
  ['Período (T)', 'Tempo necessário para completar um ciclo, medido em segundos.'],
  [
    'Timbre',
    'Qualidade que permite distinguir fontes mesmo quando produzem a mesma nota com sonoridade semelhante.',
  ],
];
const sources = [
  [
    'OpenStax · Propagação, frequência e comprimento de onda',
    'https://openstax.org/books/physics/pages/14-1-speed-of-sound-frequency-and-wavelength',
  ],
  [
    'OpenStax · Intensidade e nível sonoro',
    'https://openstax.org/books/physics/pages/14-2-sound-intensity-and-sound-level',
  ],
  ['OpenStax · Audição e timbre', 'https://openstax.org/books/college-physics-2e/pages/17-6-hearing'],
  [
    'ElephantVoices · Comunicação acústica dos elefantes',
    'https://www.elephantvoices.org/elephant-acoustic-communication',
  ],
  [
    'National Park Service · Ecolocalização dos morcegos',
    'https://www.nps.gov/subjects/bats/echolocation.htm',
  ],
  [
    'NIH / NIBIB · Ultrassons na medicina',
    'https://www.nibib.nih.gov/sites/default/files/2022-05/Fact-Sheet-Ultrasound.pdf',
  ],
];
function Quiz() {
  const [index, setIndex] = useState(0),
    [answer, setAnswer] = useState<number | null>(null),
    [score, setScore] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const question = questions[index];
  function next(reset = false) {
    setAnswer(null);
    setIndex(reset ? 0 : index + 1);
    if (reset) setScore(0);
    requestAnimationFrame(() => heading.current?.focus());
  }
  return (
    <div className="quiz instrument" id="quiz">
      <div className="figure-head">
        <span className="micro">
          QUIZ <i>/</i>{' '}
          {question ? 'PERGUNTA ' + String(index + 1).padStart(2, '0') + ' DE 05' : 'CONCLUÍDO'}
        </span>
        <div className="quiz-dots" aria-hidden="true">
          {questions.map((_, i) => (
            <i key={i} className={index >= i ? 'lit' : ''} />
          ))}
        </div>
      </div>
      {question ? (
        <>
          <h3 ref={heading} tabIndex={-1}>
            {question.q}
          </h3>
          <div className="answers">
            {question.a.map((a, i) => (
              <button
                key={a}
                disabled={answer !== null}
                className={
                  answer === null ? '' : i === question.correct ? 'correct' : i === answer ? 'wrong' : ''
                }
                onClick={() => {
                  setAnswer(i);
                  if (i === question.correct) setScore(score + 1);
                }}
              >
                <b>{String.fromCharCode(65 + i)}</b>
                {a}
                {answer !== null && i === question.correct && <Icon name="check" size={16} />}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {answer !== null && (
              <p className="feedback">
                <strong>
                  {answer === question.correct
                    ? 'Certo.'
                    : 'A resposta correta é ' + String.fromCharCode(65 + question.correct) + '.'}
                </strong>{' '}
                {question.why}
              </p>
            )}
          </div>
          {answer !== null && (
            <button className="text-link" onClick={() => next()}>
              {index === 4 ? 'Ver resultado' : 'Pergunta seguinte'} <Icon name="arrow" size={16} />
            </button>
          )}
        </>
      ) : (
        <>
          <h3 ref={heading} tabIndex={-1}>
            Acertaste em {score} de 5.
          </h3>
          <p>Podes voltar às experiências e repetir o quiz para reveres os conceitos.</p>
          <button className="primary" onClick={() => next(true)}>
            Repetir o quiz <Icon name="arrow" size={17} />
          </button>
        </>
      )}
    </div>
  );
}
export function Review() {
  return (
    <section className="chapter-section section-wrap" id="revisao" aria-labelledby="review-title">
      <SectionLabel number="07">Conclusão</SectionLabel>
      <div className="finale">
        <h2 id="review-title">
          O que ficou a vibrar<span>?</span>
        </h2>
        <svg aria-hidden="true" viewBox="0 0 450 140">
          <g fill="none" stroke="currentColor">
            {Array.from({ length: 42 }, (_, i) => (
              <ellipse
                key={i}
                cx="220"
                cy="69"
                rx={15 + i * 4.85}
                ry={4 + i * 1.35}
                transform={`rotate(${-14 + i * 0.28} 220 69)`}
                opacity={0.88 - i * 0.015}
                strokeWidth=".7"
              />
            ))}
          </g>
        </svg>
      </div>
      <div className="review-grid">
        <div>
          <h3>Em resumo</h3>
          <p>
            Uma fonte vibra, o meio transmite a perturbação e o ouvido interpreta-a. A frequência está
            ligada à altura, a amplitude à intensidade e a composição harmónica ao timbre. A duração
            indica quanto tempo o som persiste.
          </p>
          <details className="text-detail">
            <summary>
              Glossário<span aria-hidden="true">+</span>
            </summary>
            <dl>
              {terms.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </details>
          <details className="text-detail">
            <summary>
              Fontes científicas<span aria-hidden="true">+</span>
            </summary>
            <ul className="sources">
              {sources.map(([name, url]) => (
                <li key={url}>
                  <a href={url}>
                    {name} <Icon name="corner" size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
        <Quiz />
      </div>
    </section>
  );
}
