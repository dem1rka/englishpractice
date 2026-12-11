import { useEffect, useState } from 'react';
import { catalogue, displayCatalogue } from './catalog.js';
import { GamePage } from './GamePage.jsx';
import { Footer, Lobby } from './Lobby.jsx';
import { Header } from './Shell.jsx';

const resultsKey = 'wordport-results-v1';

function readResults() {
  try {
    const parsed = JSON.parse(localStorage.getItem(resultsKey) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function getHash() {
  return window.location.hash.slice(1);
}

export function App() {
  const [mode, setMode] = useState(document.documentElement.dataset.mode);
  const [route, setRoute] = useState(getHash);
  const [levelId, setLevelId] = useState('all');
  const [search, setSearch] = useState('');
  const [results, setResults] = useState(readResults);
  const gameRoute = route.startsWith('game/');
  const game = gameRoute ? catalogue.find(({ id }) => id === route.slice(5)) : null;
  const query = search.trim().toLowerCase();
  const visibleGames = displayCatalogue.filter((entry) => (
    (levelId === 'all' || levelId === entry.level.id) &&
    [entry.title, entry.topic, entry.description, entry.level.label].some((value) => value.toLowerCase().includes(query))
  ));

  useEffect(() => {
    const updateRoute = () => {
      const nextRoute = getHash();
      if (nextRoute.startsWith('game/')) window.scrollTo(0, 0);
      setRoute(nextRoute);
    };
    window.addEventListener('hashchange', updateRoute);
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);

  useEffect(() => {
    if (route === 'library' || route === 'how-to-play') {
      const section = document.getElementById(route);
      section?.scrollIntoView();
      section?.querySelector('h2')?.focus({ preventScroll: true });
    } else if (route === 'home') {
      window.scrollTo(0, 0);
    }
  }, [route]);

  function toggleMode() {
    const nextMode = mode === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.mode = nextMode;
    try {
      localStorage.setItem('wordport-theme', nextMode);
    } catch {}
    setMode(nextMode);
  }

  function surprise() {
    const options = visibleGames.length ? visibleGames : catalogue;
    window.location.hash = 'game/' + options[Math.floor(Math.random() * options.length)].id;
  }

  function saveResult(id, score) {
    const nextResults = { ...results, [id]: { score: Math.max(results[id]?.score ?? 0, score) } };
    setResults(nextResults);
    try {
      localStorage.setItem(resultsKey, JSON.stringify(nextResults));
    } catch {}
  }

  return (
    <>
      <Header mode={mode} onToggleMode={toggleMode} />
      <main id="main" tabIndex={-1}>
        {game && <GamePage key={game.id} game={game} best={results[game.id]?.score} onComplete={saveResult} />}
        {gameRoute && !game && <section className="container missing-game">
          <h1>Game not found</h1>
          <p>Choose another adventure from the library.</p>
          <a className="button button-primary" href="#library">Game library</a>
        </section>}
        {!gameRoute && <Lobby levelId={levelId} setLevelId={setLevelId} search={search} setSearch={setSearch}
          visibleGames={visibleGames} results={results} onSurprise={surprise} />}
      </main>
      <Footer />
    </>
  );
}
