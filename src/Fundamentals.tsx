import { useCallback, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Icon, SectionLabel, useDrawing } from './ui';

function AirDiagram() {
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number, time: number) => {
      const p = time * 1.25 + (step * Math.PI) / 6;
      const left = 32,
        width = w - 42,
        mid = h * 0.49;
      const rows = 9,
        cols = Math.max(34, Math.round(width / 9));
      const lambda = width * 0.45,
        k = (Math.PI * 2) / lambda;
      const displacement = (x: number) => (0.72 / k) * Math.sin(k * x - p);
      ctx.strokeStyle = '#35435e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, mid);
      ctx.lineTo(w - 5, mid);
      ctx.stroke();
      for (let i = 0; i < cols; i++) {
        const rest = (i / (cols - 1)) * width;
        const x = left + rest + displacement(rest);
        const compression = (1 - Math.cos(k * rest - p)) / 2;
        ctx.fillStyle = `rgb(${Math.round(155 - 59 * compression)},${Math.round(145 + 81 * compression)},248)`;
        for (let j = 0; j < rows; j++) {
          const y = mid + (j - (rows - 1) / 2) * Math.min(12.5, h * 0.056);
          ctx.beginPath();
          ctx.arc(x, y, 1.35 + compression * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        if (i === Math.floor(cols * 0.32)) {
          ctx.strokeStyle = '#fff';
          ctx.beginPath();
          ctx.arc(x, mid, 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#9edff0';
      ctx.fillRect(left - 9 + displacement(0), mid - h * 0.3, 3.5, h * 0.6);
    },
    [step],
  );
  const canvas = useDrawing(draw, paused);
  return (
    <figure className="air-figure instrument">
      <div className="figure-head">
        <span className="micro">
          FIG. 02 <i>/</i> PROPAGAÇÃO NO AR
        </span>
        <Icon name="wave" size={21} />
      </div>
      <div className="air-plot">
        <div className="propagation">
          Sentido da propagação <Icon name="arrow" size={18} />
        </div>
        <canvas
          ref={canvas}
          role="img"
          aria-label="O pistão oscila e as partículas aproximam-se e afastam-se. A partícula com anel oscila horizontalmente em torno da mesma posição."
        />
      </div>
      <figcaption className="air-controls">
        <div className="legend">
          <span>Compressão</span>
          <span>Rarefação</span>
        </div>
        <div className="button-pair">
          {!reduced && (
            <button
              className="icon-btn"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Retomar propagação' : 'Pausar propagação'}
            >
              <Icon name={paused ? 'play' : 'pause'} size={15} />
            </button>
          )}
          <button
            className="icon-btn"
            onClick={() => {
              setPaused(true);
              setStep((s) => s + 1);
            }}
            aria-label="Avançar um passo na propagação"
          >
            <Icon name="next" size={15} />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
export function Fundamentals() {
  return (
    <section
      className="chapter-section section-wrap"
      id="fundamentals"
      aria-labelledby="fund-title"
      tabIndex={-1}
    >
      <SectionLabel number="01">Fundamentos</SectionLabel>
      <div className="editorial-split">
        <div>
          <h2 id="fund-title">
            Tudo começa com
            <br />
            uma vibração<span>.</span>
          </h2>
          <p className="lead">
            Uma corda de guitarra, as pregas vocais ou a membrana de uma coluna põem o ar à sua volta em
            movimento.
          </p>
          <p>
            O som é uma onda mecânica. A vibração passa de partícula em partícula através de um meio
            material, como o ar, a água ou um sólido. No vácuo, o som não se propaga.
          </p>
        </div>
        <AirDiagram />
      </div>
      <div className="observation">
        <span className="micro">O QUE OBSERVAR</span>
        <p>
          Segue a partícula marcada com um anel. Ela oscila na direção em que a onda avança. No ar, esta
          onda longitudinal alterna zonas de <strong>compressão</strong>, com partículas mais juntas, e
          de <strong>rarefação</strong>, com partículas mais afastadas.
        </p>
      </div>
    </section>
  );
}
