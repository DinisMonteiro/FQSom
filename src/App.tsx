import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll } from 'motion/react';
import { Brand, Icon } from './ui';
import { useTone } from './audio';
import { Hero } from './Hero';
import { Fundamentals } from './Fundamentals';
import { Characteristics } from './Characteristics';
import { Lab } from './Lab';
import { Spectrum } from './Spectrum';
import { Review } from './Review';

const links = [
  ['01', 'Fundamentos', 'fundamentals'],
  ['02', 'Características', 'caracteristicas'],
  ['03', 'Espetro', 'espetro'],
  ['04', 'Revisão', 'revisao'],
];
function Header() {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState('inicio');
  const menuButton = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    if (open) document.querySelector<HTMLAnchorElement>('#chapters a')?.focus();
  }, [open]);
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('main > section')];
    let raf = 0;
    function update() {
      raf = 0;
      const reachedEnd =
        Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight;
      const current = reachedEnd
        ? sections.at(-1)
        : sections.filter((s) => s.getBoundingClientRect().top <= 135).at(-1);
      setActive(current?.id ?? 'inicio');
    }
    function scroll() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && menuButton.current?.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        menuButton.current.focus();
      }
    }
    function close() {
      setOpen(false);
    }
    update();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('hashchange', close);
    document.addEventListener('keydown', escape);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('hashchange', close);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  return (
    <header className="top">
      <div className="header-inner section-wrap">
        <Brand />
        <nav
          id="chapters"
          aria-label="Navegação principal"
          className={'main-nav' + (open ? ' open' : '')}
        >
          {links.map(([n, title, id]) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              <small>{n}</small>
              {title}
            </a>
          ))}
        </nav>
        <div className="header-tools">
          <a
            href="#laboratorio"
            className="lab-link"
            aria-current={active === 'laboratorio' ? 'location' : undefined}
            onClick={() => setOpen(false)}
          >
            <Icon name="flask" size={16} />
            Laboratório
          </a>
          <button
            ref={menuButton}
            className="mobile-menu icon-btn"
            aria-controls="chapters"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      <motion.div className="read-progress" style={{ scaleX: scrollYProgress }} />
    </header>
  );
}
export function App() {
  const tone = useTone();
  useEffect(() => {
    // O primeiro salto por fragmento pode anteceder a montagem do React e das fontes.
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
      <Header />
      <main>
        <Hero tone={tone} />
        <Fundamentals />
        <Characteristics />
        <Lab tone={tone} />
        <Spectrum />
        <Review />
      </main>
      {tone.error && (
        <div className="audio-error" role="status">
          {tone.error}
        </div>
      )}
      <footer>
        <div className="section-wrap">
          <Brand />
          <span>Laboratório de ondas</span>
          <a href="#inicio">
            Voltar ao início <Icon name="up" size={16} />
          </a>
        </div>
      </footer>
    </MotionConfig>
  );
}
