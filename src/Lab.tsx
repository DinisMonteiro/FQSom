import { useId, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { Icon, SectionLabel, format } from './ui';
import type { Tone } from './audio';

type Shape = 'sine' | 'triangle' | 'square';
const shapes: { type: Shape; label: string }[] = [
  { type: 'sine', label: 'Senoidal' },
  { type: 'triangle', label: 'Triangular' },
  { type: 'square', label: 'Quadrada' },
];
function sample(shape: Shape, phase: number) {
  if (shape === 'triangle') return (2 / Math.PI) * Math.asin(Math.sin(phase));
  if (shape === 'square') return Math.sin(phase) >= 0 ? 1 : -1;
  return Math.sin(phase);
}
function Signal({
  frequency,
  amplitude,
  shape,
  playing,
}: {
  frequency: number;
  amplitude: number;
  shape: Shape;
  playing: boolean;
}) {
  const reduced = useReducedMotion();
  const points = Array.from({ length: 1001 }, (_, i) => {
    const y = 90 - ((sample(shape, (i / 1000) * 0.01 * frequency * 2 * Math.PI) * amplitude) / 100) * 82;
    return `${i * 0.7},${y.toFixed(2)}`;
  }).join(' ');
  return (
    <div className="signal-chart">
      <div className="chart-label">Pressão relativa</div>
      <svg
        viewBox="0 0 700 180"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Forma ${shapes.find((s) => s.type === shape)?.label.toLowerCase()} a ${frequency} Hz e ${amplitude}% de amplitude em dez milissegundos`}
      >
        {[8, 49, 90, 131, 172].map((y) => (
          <line key={y} x1="0" x2="700" y1={y} y2={y} stroke={y === 90 ? '#41536c' : '#27364b'} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line
            key={i}
            x1={i * 140}
            x2={i * 140}
            y1="0"
            y2="180"
            stroke="#263347"
            strokeDasharray="2 6"
          />
        ))}
        <polyline
          points={points}
          fill="none"
          stroke="#65e6ff"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        {playing && !reduced && (
          <circle r="4" fill="white">
            <animateMotion
              dur="1.45s"
              path={'M' + points.replaceAll(' ', ' L')}
              calcMode="linear"
              fill="freeze"
            />
          </circle>
        )}
      </svg>
      <div className="time-ticks">
        {[0, 2, 4, 6, 8, 10].map((v) => (
          <span key={v}>{v} ms</span>
        ))}
      </div>
    </div>
  );
}
function Harmonics({ shape, frequency }: { shape: Shape; frequency: number }) {
  const harmonics = Array.from({ length: 7 }, (_, i) => {
    const n = i + 1;
    return n === 1
      ? 1
      : n % 2 === 0 || shape === 'sine'
        ? 0
        : 1 / Math.pow(n, shape === 'triangle' ? 2 : 1);
  });
  return (
    <div className="harmonics">
      <div className="chart-label">Amplitude relativa à fundamental · primeiros sete harmónicos</div>
      <div
        className="harmonic-bars"
        role="img"
        aria-label={harmonics
          .map((v, i) => `${(i + 1) * frequency} Hz, ${format(v * 100, 1)} por cento`)
          .join('. ')}
      >
        {harmonics.map((v, i) => (
          <div key={i}>
            <div className="bar-well">
              <i style={{ height: v * 100 + '%' }} />
            </div>
            <span>{format((i + 1) * frequency)}</span>
          </div>
        ))}
      </div>
      <div className="chart-label right">Frequência (Hz)</div>
    </div>
  );
}
function Slider({
  label,
  value,
  min,
  max,
  unit,
  set,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  set: (n: number) => void;
}) {
  const id = useId();
  return (
    <div className={'slider ' + (unit === '%' ? 'violet' : '')}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>
        {format(value)} <small>{unit}</small>
      </output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={value + ' ' + unit}
        style={{ '--fill': ((value - min) / (max - min)) * 100 + '%' } as CSSProperties}
        onChange={(e) => set(Number(e.target.value))}
      />
    </div>
  );
}
export function Lab({ tone }: { tone: Tone }) {
  const [frequency, setFrequency] = useState(440),
    [amplitude, setAmplitude] = useState(80);
  const [mode, setMode] = useState<'onda' | 'timbre'>('onda'),
    [shape, setShape] = useState<Shape>('sine');
  const wave = mode === 'onda' ? 'sine' : shape;
  function changeMode(value: typeof mode) {
    tone.stop();
    setMode(value);
  }
  return (
    <section
      className="chapter-section lab-section section-wrap"
      id="laboratorio"
      aria-labelledby="lab-title"
    >
      <SectionLabel number="LAB">Experiência interativa</SectionLabel>
      <div className="heading-tools">
        <h2 id="lab-title">
          Laboratório de ondas<span>.</span>
        </h2>
        <div className="segmented" aria-label="Experiência">
          {(['onda', 'timbre'] as const).map((m) => (
            <button key={m} aria-pressed={mode === m} onClick={() => changeMode(m)}>
              {m === 'onda' ? 'Onda' : 'Timbre'}
            </button>
          ))}
        </div>
      </div>
      <div className="lab-layout">
        <figure className="instrument scope">
          <div className="figure-head">
            <span className="micro">
              FIG. 04 <i>/</i> OSCILOSCÓPIO
            </span>
            <span className="scope-status">
              <i />
              {shapes.find((s) => s.type === wave)?.label}
            </span>
          </div>
          <Signal
            frequency={frequency}
            amplitude={amplitude}
            shape={wave}
            playing={tone.playing === 'lab'}
          />
          {mode === 'timbre' && <Harmonics shape={wave} frequency={frequency} />}
          <figcaption className="figure-foot">
            {mode === 'onda'
              ? 'Janela de 10 ms. Cada oscilação completa corresponde a um período.'
              : 'Os traçados mostram as ondas ideais. A senoide tem apenas a fundamental. A triangular e a quadrada incluem harmónicos ímpares em proporções diferentes. Na escuta, são sintetizadas as componentes até 2 kHz.'}
          </figcaption>
        </figure>
        <div className="instrument lab-controls">
          <Slider
            label="Frequência"
            min={100}
            max={2000}
            value={frequency}
            unit="Hz"
            set={(v) => {
              tone.stop();
              setFrequency(v);
            }}
          />
          <Slider
            label="Amplitude relativa"
            min={0}
            max={100}
            value={amplitude}
            unit="%"
            set={(v) => {
              tone.stop();
              setAmplitude(v);
            }}
          />
          {mode === 'timbre' && (
            <fieldset className="shape-buttons">
              <legend>Forma de onda</legend>
              {shapes.map((s) => (
                <button
                  key={s.type}
                  aria-pressed={s.type === shape}
                  onClick={() => {
                    tone.stop();
                    setShape(s.type);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </fieldset>
          )}
          <div className="lab-audio">
            <button
              className="primary"
              disabled={tone.muted || amplitude === 0}
              onClick={() =>
                tone.playing === 'lab'
                  ? tone.stop()
                  : void tone.play('lab', frequency, amplitude / 100, wave)
              }
            >
              <Icon name={tone.playing === 'lab' ? 'stop' : 'play'} size={16} />
              {tone.playing === 'lab' ? 'Parar exemplo' : 'Ouvir exemplo'}
            </button>
            <button
              className="icon-btn"
              onClick={tone.toggleMute}
              aria-label={tone.muted ? 'Ativar áudio' : 'Silenciar áudio'}
              aria-pressed={tone.muted}
            >
              <Icon name={tone.muted ? 'mute' : 'audio'} size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
