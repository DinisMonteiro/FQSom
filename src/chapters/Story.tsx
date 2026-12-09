import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useReducedMotion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Icon } from '../ui';

const AcousticScene = lazy(() => import('./AcousticScene'));
export type SceneState = RefObject<{
  progress: number;
  x: number;
  y: number;
  step: number;
  paused: boolean;
  reduced: boolean;
  redraw?: () => void;
}>;
class SceneBoundary extends Component<{ children: ReactNode; failed: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.failed();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Diagram({ step, running }: { step: number; running: boolean }) {
  const root = useRef<SVGSVGElement>(null),
    time = useRef(0);
  useEffect(() => {
    const columns = root.current!.querySelectorAll<SVGUseElement>('.air-column');
    const marker = root.current!.querySelector<SVGCircleElement>('.diagram-marker');
    function paint() {
      const phase = time.current + step * 0.6;
      columns.forEach((column, i) => {
        const offset = 15 * Math.sin(i * 0.22 - phase);
        column.setAttribute('transform', 'translate(' + offset + ' 0)');
        if (i === 41) marker?.setAttribute('cx', String(188 + i * 7.5 + offset));
      });
    }
    let frame = 0,
      last = 0;
    function tick(now: number) {
      if (now - last > 42) {
        time.current += last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    paint();
    if (running) frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [step, running]);
  return (
    <svg ref={root} className="scene-diagram" viewBox="0 0 960 420" aria-hidden="true">
      <g className="diagram-rings" fill="none" stroke="#a9afa0">
        {Array.from({ length: 42 }, (_, i) => (
          <ellipse
            key={i}
            cx="480"
            cy="254"
            rx={38 + i * 14}
            ry={10 + i * 3.4}
            opacity={0.12 + 0.3 * (0.5 + 0.5 * Math.cos(i * 0.65))}
            strokeDasharray="1 3.2"
          />
        ))}
        <path
          d="M450 244v-78q0-7 7-8l37-5q7-1 12 4l8 6v78l-12 9-45 2Z"
          fill="#373c34"
          stroke="#9ca391"
        />
        <ellipse cx="474" cy="216" rx="14" ry="15" />
        <circle cx="474" cy="178" r="5" />
      </g>

      <defs>
        <g id="air-column">
          {Array.from({ length: 9 }, (_, j) => (
            <circle key={j} cy={162 + j * 11} r="1.55" />
          ))}
        </g>
      </defs>
      <g className="diagram-air" fill="#c6ccbb">
        {Array.from({ length: 76 }, (_, i) => (
          <use
            className="air-column"
            key={i}
            href="#air-column"
            x={188 + i * 7.5}
            transform={'translate(' + 15 * Math.sin(i * 0.22) + ' 0)'}
          />
        ))}
        <circle
          className="diagram-marker"
          cx={188 + 41 * 7.5 + 15 * Math.sin(41 * 0.22)}
          cy="206"
          r="5"
          fill="none"
          stroke="#e5ead7"
          strokeWidth="1.7"
        />
      </g>
    </svg>
  );
}
export function Story() {
  const shell = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const model: SceneState = useRef({ progress: 0, x: 0, y: 0, step: 0, paused: false, reduced: false });
  const [capable, setCapable] = useState(false),
    [ready, setReady] = useState(false),
    [visible, setVisible] = useState(true);
  const [compact, setCompact] = useState(false),
    [paused, setPaused] = useState(false),
    [step, setStep] = useState(0);
  const markReady = useCallback(() => setReady(true), []);
  const fail = useCallback(() => {
    setCapable(false);
    setReady(false);
  }, []);
  useEffect(() => {
    try {
      const test = document.createElement('canvas').getContext('webgl2');
      setCapable(!!test);
      test?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setCapable(false);
    }
    const media = matchMedia('(max-width: 700px)');
    const resize = () => setCompact(media.matches);
    resize();
    media.addEventListener('change', resize);
    let inView = true;
    const visibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      visibility();
    });
    observer.observe(shell.current!);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      media.removeEventListener('change', resize);
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    model.current.paused = paused;
    model.current.step = step;
    model.current.reduced = reduce;
    model.current.redraw?.();
  }, [paused, step, reduce, model]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const update = (p: number) => {
      model.current.progress = p;
      stage.current?.style.setProperty(
        '--air',
        String(Math.min(1, Math.max(0, ((reduce ? (p < 0.25 ? 0 : 1) : p) - 0.16) / 0.37))),
      );
      model.current.redraw?.();
    };
    const trigger = ScrollTrigger.create({
      trigger: shell.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    });
    update(trigger.progress);
    const move = (e: PointerEvent) => {
      model.current.x = (e.clientX / innerWidth) * 2 - 1;
      model.current.y = 1 - (2 * e.clientY) / innerHeight;
    };
    const element = shell.current!;
    element.addEventListener('pointermove', move, { passive: true });
    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.to('.opening-title .mask-inner', {
        yPercent: -106,
        ease: 'none',
        scrollTrigger: { trigger: '#inicio', start: 'top top', end: '65% top', scrub: true },
      });
      gsap.utils.toArray<HTMLElement>('.story-copy .mask-inner').forEach((el) => {
        gsap.from(el, {
          yPercent: 103,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentNode as Element,
            start: 'top 94%',
            end: 'top 65%',
            scrub: true,
          },
        });
      });
    }, shell);
    return () => {
      ctx.revert();
      trigger.kill();
      element.removeEventListener('pointermove', move);
    };
  }, [reduce, model]);
  const advance = () => {
    setPaused(true);
    setStep((s) => s + 1);
  };
  const pauseButton = (
    <button
      className="motion-button"
      aria-label={paused ? 'Retomar movimento' : 'Pausar movimento'}
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
    >
      <Icon name={paused ? 'play' : 'pause'} size={12} />
      {paused ? 'Retomar' : 'Pausar'}
    </button>
  );
  return (
    <div ref={shell} className="story">
      <div ref={stage} className={'story-stage' + (ready ? ' rendered' : '')} aria-hidden="true">
        <div className="stage-light" />
        <Diagram step={step} running={!capable && visible && !reduce && !paused} />
        {capable && (
          <SceneBoundary failed={fail}>
            <Suspense fallback={null}>
              <AcousticScene
                model={model}
                compact={compact}
                running={visible && !paused && !reduce}
                ready={markReady}
                lost={fail}
              />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <section id="inicio" className="story-page opening" aria-labelledby="opening-title">
        <div className="opening-head">
          <p className="kicker">
            <i /> UMA EXPERIÊNCIA DE ACÚSTICA
          </p>
          <h1 className="opening-title mask" id="opening-title">
            <span className="mask-inner">Ver. Ouvir. Compreender.</span>
          </h1>
        </div>
        <div className="opening-action">
          <p>
            Segue uma vibração, da fonte
            <br />
            ao ouvido humano.
          </p>
          <a className="light-pill" href="#fundamentals">
            Explorar o som <Icon name="down" size={16} />
          </a>
        </div>
        <div className="scene-footer">
          <span>
            <b>01</b> / 07 <i /> Introdução
          </span>
          {!reduce && pauseButton}
        </div>
      </section>
      <section
        id="fundamentals"
        className="story-page lesson"
        tabIndex={-1}
        aria-labelledby="fund-title"
      >
        <div className="story-copy">
          <p className="kicker">
            <i /> 02 / PRODUÇÃO
          </p>
          <h2 className="mask" id="fund-title">
            <span className="mask-inner">O ar vibra.</span>
          </h2>
          <p className="lead">
            Uma corda de guitarra, as pregas vocais ou a membrana de uma coluna põem as partículas de ar
            a oscilar.
          </p>
          <p>
            O som é uma onda mecânica. Quando as partículas se aproximam, a pressão aumenta. É uma
            compressão. Quando se afastam, forma-se uma rarefação.
          </p>
          <div className="density-key">
            <span>
              <i aria-hidden="true" />
              Compressão
            </span>
            <span>
              <i aria-hidden="true" />
              Rarefação
            </span>
          </div>
          <a className="text-link" href="#propagacao">
            Seguir a onda <Icon name="down" size={15} />
          </a>
        </div>
      </section>
      <section id="propagacao" className="story-page lesson" aria-labelledby="prop-title">
        <div className="story-copy">
          <p className="kicker">
            <i /> 03 / PROPAGAÇÃO
          </p>
          <h2 className="mask" id="prop-title">
            <span className="mask-inner">A energia viaja.</span>
          </h2>
          <p className="lead">
            Segue a partícula assinalada. Ela oscila perto da sua posição de equilíbrio enquanto a onda
            transporta energia pelo ar.
          </p>
          <p>
            No ar, o som é uma onda longitudinal. Também se transmite na água e nos sólidos. No vácuo,
            falta o meio material que transmite a vibração.
          </p>
          <div className="story-controls">
            {!reduce && pauseButton}
            <button className="motion-button" onClick={advance}>
              <Icon name="next" size={13} /> Avançar um passo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
