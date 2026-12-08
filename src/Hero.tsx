import { useCallback, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Icon, SectionLabel, useDrawing } from './ui';
import type { Tone } from './audio';

function WaveField() {
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const pointer = useRef(0);
  const tilt = useRef(0);
  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, time: number) => {
    tilt.current += (pointer.current - tilt.current) * 0.045;
    const phase = time * 0.36 + tilt.current * 0.45;
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, 'rgba(80,169,196,0.12)');
    gradient.addColorStop(0.13, '#50e3ff');
    gradient.addColorStop(0.34, '#8af0ff');
    gradient.addColorStop(0.56, '#8ca7ff');
    gradient.addColorStop(0.78, '#bc97ff');
    gradient.addColorStop(1, 'rgba(176,143,245,0.23)');
    ctx.strokeStyle = gradient;
    const lines = w < 420 ? 34 : 50,
      samples = Math.ceil(w / 2.8);
    for (let i = 0; i < lines; i++) {
      const z = i / (lines - 1);
      ctx.globalAlpha = 0.57 + 0.32 * Math.sin(z * Math.PI) + (i % 8 === 0 ? 0.1 : 0);
      ctx.lineWidth = i % 9 === 0 ? 1.42 : 1.04;
      ctx.beginPath();
      for (let j = 0; j <= samples; j++) {
        const x = j / samples;
        const env = 0.12 + 0.88 * Math.pow(Math.sin(x * Math.PI), 0.68);
        const bend = 0.5 * Math.sin(phase + x * 4.6);
        const wave =
          -Math.sin(x * 11.6 - 1.55 + (z - 0.5) * 2.68 + bend) * 0.32 +
          Math.sin(x * 5.2 + z * 3.7 - 1.8 + 0.42 * Math.sin(phase)) * 0.09;
        const y = h * (0.49 + env * (wave + (z - 0.5) * 0.35));
        if (!j) ctx.moveTo(0, y);
        else ctx.lineTo(x * w, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, []);
  const canvas = useDrawing(draw, paused);
  return (
    <figure className="hero-figure" aria-label="Modelo ilustrativo de ondas sobrepostas">
      <div className="field-top">
        <span>
          <i className="signal-dot" /> CAMPO DE ONDAS
        </span>
        <span className="fig-id">FIG. 01</span>
      </div>
      <div
        className="field-plot"
        onPointerMove={(e) => {
          if (!paused && !reduced) {
            const r = e.currentTarget.getBoundingClientRect();
            pointer.current = ((e.clientX - r.left) / r.width) * 2 - 1;
          }
        }}
        onPointerLeave={() => {
          pointer.current = 0;
        }}
      >
        <i className="cross tl" />
        <i className="cross tr" />
        <i className="cross bl" />
        <i className="cross br" />
        <div className="field-axis" />
        <canvas
          ref={canvas}
          role="img"
          aria-label="Uma superfície de linhas onduladas passa do ciano ao violeta, com cristas e vales sucessivos."
        />
      </div>
      <figcaption className="field-caption">
        <span>
          <i /> Superposição de ondas
        </span>
        {reduced ? (
          <small>VISTA ESTÁTICA</small>
        ) : (
          <button
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Retomar animação da onda' : 'Pausar animação da onda'}
          >
            <Icon name={paused ? 'play' : 'pause'} size={12} />
            {paused ? 'Retomar' : 'Pausar'}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
const chapters = [
  { n: '01', to: 'fundamentals', title: 'Vibração', sub: 'Como nasce o som', icon: 'wave' },
  { n: '02', to: 'caracteristicas', title: 'Frequência', sub: 'O que distingue os sons', icon: 'bars' },
  { n: '03', to: 'espetro', title: 'Audição', sub: 'Os limites do ouvido', icon: 'ear' },
] as const;
export function Hero({ tone }: { tone: Tone }) {
  const reduced = useReducedMotion();
  return (
    <section id="inicio" className="hero section-wrap">
      <div className="hero-body">
        <motion.div
          className="hero-copy"
          initial={reduced ? false : { y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48 }}
        >
          <SectionLabel number="01">A ciência do som</SectionLabel>
          <h1>
            O som que
            <br />
            <span>não vemos</span>
            <em>.</em>
          </h1>
          <p>Descobre a física por detrás de cada vibração.</p>
          <div className="hero-actions">
            <a className="primary" href="#fundamentals">
              Explorar o som <Icon name="arrow" size={19} />
            </a>
            <button
              className="listen"
              disabled={tone.muted}
              onClick={() => (tone.playing === 'hero' ? tone.stop() : void tone.play('hero'))}
            >
              <span>
                <Icon name={tone.playing === 'hero' ? 'stop' : 'play'} size={13} />
              </span>
              {tone.playing === 'hero' ? 'Parar exemplo' : 'Ouvir exemplo'}
            </button>
          </div>
        </motion.div>
        <WaveField />
      </div>
      <nav className="chapter-rail" aria-label="Percurso pelo som">
        {chapters.map((c) => (
          <a key={c.n} href={'#' + c.to}>
            <span className="chapter-icon">
              <Icon name={c.icon} size={29} />
            </span>
            <span className="chapter-text">
              <small>
                <span>{c.n} / </span>
                {c.title}
              </small>
              <strong>{c.sub}</strong>
            </span>
            <Icon name="corner" size={15} />
          </a>
        ))}
      </nav>
    </section>
  );
}
