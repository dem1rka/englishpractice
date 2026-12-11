import { ArrowUpRight, Moon, Play, Shuffle, Sun } from 'lucide-react';

export function Icon({ as: Symbol, ...props }) {
  return <Symbol size={19} strokeWidth={1.9} aria-hidden="true" {...props} />;
}

export function asset(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Wordport home">
      <img src={asset('favicon.svg')} width="38" height="38" alt="" />
      <span>Wordport</span>
    </a>
  );
}

export function Header({ mode, onToggleMode }) {
  return (
    <>
      <a className="skip-link" href="#main" onClick={(event) => {
        const main = document.querySelector('main');
        if (main) {
          event.preventDefault();
          main.focus();
          main.scrollIntoView();
        }
      }}>Skip to content</a>
      <header className="site-header">
        <div className="container header-layout">
          <Brand />
          <nav className="site-nav" aria-label="Main navigation">
            <a className="nav-current" href="#library">Game library</a>
            <a href="#how-to-play">How to play</a>
          </nav>
          <button className="theme-button" type="button" onClick={onToggleMode}>
            <Icon as={mode === 'dark' ? Sun : Moon} size={17} />
            <span>{mode === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
      </header>
    </>
  );
}

export function Hero({ onSurprise }) {
  return (
    <section className="hero container" aria-labelledby="hero-title">
      <div className="hero-panel">
        <div className="hero-copy">
          <h1 id="hero-title">English is<br />a game.</h1>
          <p>Explore 24 adventures to practise English, from A1 to C1.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#library"><Icon as={Play} size={17} /> Explore games</a>
            <button className="button button-quiet" type="button" onClick={onSurprise}><Icon as={Shuffle} size={17} /> Surprise me</button>
          </div>
        </div>
        <a className="hero-scene" href="#game/signal-tower" aria-label="Play Signal Tower">
          <img src={asset('art/signal-tower.webp')} alt="An amber radio beacon above a harbour at dusk" width="1536" height="1024" fetchPriority="high" />
          <span className="scene-caption">
            <span><strong>Signal Tower</strong><small>Listening / B1 to B2</small></span>
            <span className="scene-arrow"><Icon as={ArrowUpRight} /></span>
          </span>
        </a>
      </div>
    </section>
  );
}
