import { useId, useMemo, useState, type CSSProperties } from 'react';
import { Icon, SectionLabel, format } from '../ui';
import { coefficient, initialSettings, shapes, type Settings, type Tone } from './audio';

function Signal({ params, muted }: { params: Settings; muted: boolean }) {
  const { frequency, volume, shape } = params;
  const points = useMemo(() => {
    const partials = Array.from({ length: Math.floor(2000 / frequency) }, (_, i) =>
      coefficient(shape, i + 1),
    );
    const signal = Array.from({ length: 801 }, (_, i) =>
      partials.reduce(
        (s, a, j) => s + a * Math.sin((i / 800) * 0.01 * frequency * 2 * Math.PI * (j + 1)),
        0,
      ),
    );
    const peak = Math.max(0.001, ...signal.map(Math.abs));
    return signal
      .map((value, i) => i + ',' + (95 - (value / peak) * (muted ? 0 : volume) * 0.84).toFixed(2))
      .join(' ');
  }, [frequency, volume, shape, muted]);
  return (
    <div className="signal-chart">
      <p className="chart-label">Pressão relativa</p>
      <svg
        viewBox="0 0 800 190"
        preserveAspectRatio="none"
        role="img"
        aria-label={'Pressão relativa ao longo de 10 ms a ' + frequency + ' Hz'}
      >
        {[10, 52, 95, 138, 180].map((y) => (
          <path key={y} d={'M0 ' + y + 'h800'} stroke={y === 95 ? '#5c6058' : '#30322f'} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={'M' + i * 160 + ' 0v190'} stroke="#353832" strokeDasharray="2 7" />
        ))}
        <polyline
          points={points}
          fill="none"
          stroke="#d3dec1"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="time-ticks">
        {[0, 2, 4, 6, 8, 10].map((v) => (
          <span key={v}>{v} ms</span>
        ))}
      </div>
    </div>
  );
}
function Slider({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (n: number) => void;
}) {
  const id = useId();
  return (
    <div className="slider">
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
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
export function Lab({ tone }: { tone: Tone }) {
  const [params, setParams] = useState(initialSettings);
  function change(part: Partial<Settings>) {
    const next = { ...params, ...part };
    setParams(next);
    tone.update(next);
  }
  const harmonics = Array.from({ length: 7 }, (_, i) =>
    (i + 1) * params.frequency <= 2000 ? Math.abs(coefficient(params.shape, i + 1)) : 0,
  );
  return (
    <section
      className="chapter-section lab-section section-wrap"
      id="laboratorio"
      aria-labelledby="lab-title"
    >
      <SectionLabel number="06">Experimentação</SectionLabel>
      <h2 id="lab-title">Laboratório de ondas.</h2>
      <p className="section-lead">
        Escolhe uma forma de onda e inicia a escuta. Arrasta os controlos para ouvir a nota mudar em
        tempo real.
      </p>
      <div className="lab-layout">
        <figure className="scope instrument">
          <div className="figure-head">
            <span>Osciloscópio</span>
            <span className="scope-status">
              <i className={tone.playing && !tone.muted ? 'on' : ''} />
              {tone.playing ? (tone.muted ? 'Silenciado' : 'Em escuta') : 'Em silêncio'}
            </span>
          </div>
          <Signal params={params} muted={tone.muted} />
          <figcaption className="figure-foot">
            Janela de 10 ms · Período de {format(1000 / params.frequency, 2)} ms
          </figcaption>
        </figure>
        <div className="lab-controls">
          <fieldset className="shape-buttons">
            <legend>Forma de onda</legend>
            {shapes.map((s) => (
              <button
                key={s.type}
                aria-pressed={params.shape === s.type}
                onClick={() => change({ shape: s.type })}
              >
                {s.label}
              </button>
            ))}
          </fieldset>
          <Slider
            label="Frequência"
            min={100}
            max={2000}
            value={params.frequency}
            unit="Hz"
            onChange={(frequency) => change({ frequency })}
          />
          <Slider
            label="Volume"
            min={0}
            max={100}
            value={params.volume}
            unit="%"
            onChange={(volume) => change({ volume })}
          />
          <div className="lab-audio">
            <button
              className="light-pill"
              onClick={() => (tone.playing ? tone.stop() : void tone.start(params))}
            >
              <Icon name={tone.playing ? 'stop' : 'play'} size={15} />
              {tone.playing ? 'Parar' : 'Iniciar'}
            </button>
            <button className="motion-button" aria-pressed={tone.muted} onClick={tone.toggleMute}>
              <Icon name={tone.muted ? 'mute' : 'audio'} size={16} />
              {tone.muted ? 'Ativar áudio' : 'Silenciar'}
            </button>
          </div>
        </div>
      </div>
      <details className="text-detail">
        <summary>
          Ver a fundamental e os harmónicos<span>+</span>
        </summary>
        <p>
          O espetro de amplitude mostra quanto pesa cada frequência no som. Compara os timbres mantendo a
          mesma fundamental. A síntese inclui as componentes até 2 kHz.
        </p>
        <div className="chart-label">Amplitude relativa à fundamental · primeiros sete harmónicos</div>
        <div
          className="harmonic-bars"
          role="img"
          aria-label={harmonics
            .map(
              (v, i) => format((i + 1) * params.frequency) + ' Hz, ' + format(v * 100, 1) + ' por cento',
            )
            .join('. ')}
        >
          {harmonics.map((v, i) => (
            <div key={i}>
              <div className="bar-well">
                <i style={{ height: v * 100 + '%' }} />
              </div>
              <span>{format((i + 1) * params.frequency, 0)}</span>
            </div>
          ))}
        </div>
        <div className="chart-label">Frequência (Hz)</div>
      </details>
    </section>
  );
}
