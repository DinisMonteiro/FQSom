import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll } from 'motion/react';
import { Brand, Icon } from './ui';
import { Story } from './chapters/Story';
import { Characteristics } from './chapters/Characteristics';
import { Spectrum } from './chapters/Spectrum';
import { Review } from './chapters/Review';
import { Lab } from './lab/Lab';
import { useTone, type Tone } from './lab/audio';

const chapters = [
  ['inicio', 'Introdução'],
  ['fundamentals', 'Produção'],
  ['propagacao', 'Propagação'],
  ['caracteristicas', 'Características'],
  ['espetro', 'Espetro'],
  ['laboratorio', 'Laboratório'],
  ['revisao', 'Conclusão'],
];
function Navigation({ tone }: { tone: Tone }) {
  const [active, setActive] = useState(0),
    [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    const elements = chapters.map(([id]) => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      let current = 0;
      elements.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top <= Math.min(innerHeight * 0.44, 310)) current = i;
      });
      if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) current = 6;
      setActive(current);
      setScrolled(scrollY > 50);
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', scroll);
    return () => {
      removeEventListener('scroll', scroll);
      removeEventListener('resize', scroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector('a')?.focus();
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        menu.current?.focus();
      }
    }
    function outside(e: PointerEvent) {
      if (!panel.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node))
        setOpen(false);
    }
    function close() {
      setOpen(false);
    }
    addEventListener('keydown', escape);
    addEventListener('hashchange', close);
    addEventListener('pointerdown', outside);
    return () => {
      removeEventListener('keydown', escape);
      removeEventListener('hashchange', close);
      removeEventListener('pointerdown', outside);
    };
  }, [open]);
  return (
    <>
      <header className={'top' + (scrolled || open ? ' shaded' : '')}>
        <div className="header-inner">
          <Brand />
          <nav className="top-links" aria-label="Navegação principal">
            <a href="#fundamentals">Percurso</a>
            <a href="#laboratorio">Laboratório</a>
            <a href="#quiz">Quiz</a>
          </nav>
          <div className="header-tools">
            {tone.playing && (
              <button className="stop-anywhere" onClick={tone.stop}>
                <Icon name="stop" size={12} /> Parar som
              </button>
            )}
            <button
              className="index-button"
              ref={menu}
              aria-expanded={open}
              aria-controls="chapters"
              onClick={() => setOpen(!open)}
            >
              {open ? 'Fechar' : 'Índice'}
              <Icon name={open ? 'close' : 'menu'} size={15} />
            </button>
          </div>
        </div>
        <nav
          id="chapters"
          className="index-panel"
          ref={panel}
          hidden={!open}
          aria-label="Índice da experiência"
        >
          {chapters.map(([id, name], i) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={i === active ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              <small>0{i + 1}</small>
              {name}
              <Icon name="corner" size={14} />
            </a>
          ))}
        </nav>
        <motion.div className="read-progress" style={{ scaleX: scrollYProgress }} />
      </header>
      {active < 3 && (
        <nav className="scene-nav" aria-label="Cenas">
          {chapters.map(([id, title], i) => (
            <a
              href={'#' + id}
              key={id}
              aria-label={'Cena ' + (i + 1) + ', ' + title}
              aria-current={active === i ? 'location' : undefined}
            >
              <span>{title}</span>
              <b />
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
export function App() {
  const tone = useTone();
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id)
      void document.fonts.ready.then(() => {
        if (location.hash.slice(1) === id)
          document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
      });
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#fundamentals">
        Saltar para os fundamentos
      </a>
      <Navigation tone={tone} />
      <main>
        <Story />
        <Characteristics />
        <Spectrum />
        <Lab tone={tone} />
        <Review />
      </main>
      {tone.error && (
        <p role="status" className="audio-error">
          {tone.error}
        </p>
      )}
      <footer>
        <div className="section-wrap">
          <Brand />
          <span>Laboratório de ondas</span>
          <a href="#inicio">
            Voltar ao início <Icon name="up" size={15} />
          </a>
        </div>
      </footer>
    </MotionConfig>
  );
}
