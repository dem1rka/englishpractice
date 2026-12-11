import { ArrowRight, BookOpen, CircleHelp, Compass, Search, Trophy, X } from 'lucide-react';
import { levels } from './catalog.js';
import { Brand, Hero, Icon, asset } from './Shell.jsx';

export function LevelLabel({ level }) {
  return <span className={'level-label level-' + level.id}>{level.label}</span>;
}

function GameTile({ game, result, eager }) {
  return (
    <li>
      <a className="game-tile" href={'#game/' + game.id}>
        <img className={'cover cover-' + game.art} src={asset('art/' + game.art + '.webp')} alt="" width="512" height="342" loading={eager ? 'eager' : 'lazy'} />
        <div className="tile-content">
          <h3>{game.title}</h3>
          <p>{game.description}</p>
          <div className="tile-footer">
            <LevelLabel level={game.level} />
            <span>{game.topic}</span>
            {result && <span className="tile-complete" title={'Best score: ' + result.score}>
              <Icon as={Trophy} size={15} /><span className="visually-hidden">Completed. Best score {result.score}.</span>
            </span>}
            <span className="tile-arrow"><Icon as={ArrowRight} size={17} /></span>
          </div>
        </div>
      </a>
    </li>
  );
}

export function Lobby({ levelId, setLevelId, search, setSearch, visibleGames, results, onSurprise }) {
  return (
    <>
      <Hero onSurprise={onSurprise} />
      <section className="library container" id="library" aria-labelledby="library-heading">
        <div className="library-heading">
          <h2 id="library-heading" tabIndex={-1}>Game library</h2>
          <label className="search-box">
            <Icon as={Search} size={17} />
            <span className="visually-hidden">Search games or topics</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search games or topics" type="search" />
          </label>
        </div>
        <div className="library-toolbar">
          <div className="level-filters" role="group" aria-label="English level">
            <button className="filter" type="button" aria-pressed={levelId === 'all'} onClick={() => setLevelId('all')}>All games</button>
            {levels.map((level) => (
              <button key={level.id} className="filter" type="button" aria-pressed={levelId === level.id} onClick={() => setLevelId(level.id)}>
                {level.label}
              </button>
            ))}
          </div>
          <p className="library-count" role="status">{visibleGames.length} {visibleGames.length === 1 ? 'game' : 'games'}</p>
        </div>
        {visibleGames.length ? (
          <ul className="game-grid">
            {visibleGames.map((game, index) => <GameTile key={game.id} game={game} result={game.level.id === 'elementary' ? undefined : results[game.id]} eager={index < 3} />)}
          </ul>
        ) : (
          <div className="empty-library">
            <Icon as={Search} size={28} />
            <h3>No games found</h3>
            <p>Try a different topic or clear the filters.</p>
            <button type="button" className="button button-quiet" onClick={() => { setSearch(''); setLevelId('all'); }}><Icon as={X} size={16} /> Clear filters</button>
          </div>
        )}
      </section>
      <section className="guide container" id="how-to-play" aria-labelledby="guide-heading">
        <div className="guide-intro">
          <Icon as={Compass} size={28} />
          <h2 id="guide-heading" tabIndex={-1}>How to play</h2>
          <p>Choose a level and open any game. Each one teaches you its rules and explains the answers as you play.</p>
          <p><Icon as={CircleHelp} size={17} /> Hints are optional. You can replay every mission.</p>
        </div>
        <ul className="level-guide">
          {levels.map((level) => (
            <li key={level.id}>
              <a href="#library" onClick={() => { setSearch(''); setLevelId(level.id); }}>
                <LevelLabel level={level} />
                <span><strong>{level.name}</strong><small>{level.description}</small></span>
                <Icon as={ArrowRight} size={18} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-layout">
        <Brand />
        <a href="#library"><Icon as={BookOpen} size={18} /> Game library</a>
      </div>
    </footer>
  );
}
