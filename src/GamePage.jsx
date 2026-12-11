import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, CircleHelp, Lightbulb, RotateCcw, Trophy } from 'lucide-react';
import { catalogue } from './catalog.js';
import { LevelLabel } from './Lobby.jsx';
import { Icon, asset } from './Shell.jsx';
import { Action, shuffle } from './games/controls.jsx';
import { boards, scenarios } from './games/index.js';

const missions = {
  'argument-relay': lazy(() => import('./games/advanced/ArgumentRelay.jsx')),
  'echo-court': lazy(() => import('./games/advanced/EchoCourt.jsx')),
  'verb-circuit': lazy(() => import('./games/intermediate/VerbCircuit.jsx')),
  'border-signals': lazy(() => import('./games/intermediate/BorderSignals.jsx')),
  'fine-print': lazy(() => import('./games/advanced/FinePrint.jsx')),
  'spotlight': lazy(() => import('./games/advanced/FirstQuestion.jsx')),
  'signal-tower': lazy(() => import('./games/intermediate/SignalTower.jsx')),
  'forecast-bureau': lazy(() => import('./games/intermediate/ForecastBureau.jsx')),
  'wildlife-watch': lazy(() => import('./games/redesign/Dispatch.jsx')),
  'station-sprint': lazy(() => import('./games/station/StationSprint.jsx')),
  'pocket-market': lazy(() => import('./games/redesign/Packing.jsx')),
  'sound-dock': lazy(() => import('./games/redesign/Rescue.jsx')),
  'tense-tunnel': lazy(() => import('./games/redesign/Shift.jsx')),
  'house-of-clues': lazy(() => import('./games/redesign/WaterLock.jsx')),
  'robot-routine': lazy(() => import('./games/redesign/Workbench.jsx')),
  'lost-and-found': lazy(() => import('./games/redesign/Grid.jsx')),
};

export function GamePage({ game, ...legacy }) {
  const Mission = missions[game.id];
  useEffect(() => {
    document.title = game.title + ' | Wordport';
    return () => { document.title = 'Wordport | English is a game'; };
  }, [game.title]);

  return (
    <article className="game-page container">
      <a className="back-link" href="#library"><Icon as={ArrowLeft} size={17} /> Game library</a>
      <div className="game-layout">
        <aside className="mission-side" aria-label="Mission information">
          <img src={asset('art/' + game.art + '.webp')} width="512" height="342" alt="" />
          <h1>{game.title}</h1>
          <div className="mission-meta"><LevelLabel level={game.level} /><span>{game.topic}</span></div>
          <details className="mission-instructions">
            <summary><Icon as={CircleHelp} size={17} /> How to play</summary>
            <p>{game.instructions}</p>
          </details>
        </aside>
        <div className="mission-stage">
          {Mission ? (
            <Suspense fallback={<p role="status">Opening mission…</p>}><Mission /></Suspense>
          ) : <LegacyGame game={game} {...legacy} />}
        </div>
      </div>
    </article>
  );
}

function GameSummary({ game, rounds, points, best, onReplay }) {
  const title = useRef(null);
  const score = points.reduce((total, value) => total + value, 0);
  const clean = points.filter((value) => value === 2).length;
  const sameLevel = catalogue.filter((entry) => entry.level.id === game.level.id);
  const next = sameLevel[(sameLevel.findIndex((entry) => entry.id === game.id) + 1) % sameLevel.length];
  useEffect(() => { title.current?.focus(); }, []);

  return (
    <section className="game-summary" aria-labelledby="summary-title">
      <Icon as={Trophy} size={34} />
      <h2 id="summary-title" tabIndex={-1} ref={title}>Mission complete</h2>
      <p>You finished {game.title}. {clean} of {rounds.length} rounds solved on the first try without help.</p>
      <div className="result-scores">
        <div><strong>{score} / {rounds.length * 2}</strong><span>Points this run</span></div>
        <div><strong>{Math.max(best ?? 0, score)}</strong><span>Best on this device</span></div>
      </div>
      <p className="score-rule">A first-try solve earns two points. A solve with help or after a retry earns one. Revealing the solution earns zero.</p>
      <details className="round-review">
        <summary>Review the answers</summary>
        <ol>{rounds.map((round) => <li key={round.title}><strong>{round.title}</strong><p>{round.explain}</p></li>)}</ol>
      </details>
      <div className="board-actions">
        <button className="button button-primary" type="button" onClick={onReplay}><Icon as={RotateCcw} size={17} /> Play again</button>
        <a className="button button-quiet" href={'#game/' + next.id}>Play {next.title}<Icon as={ArrowRight} size={17} /></a>
        <a className="button button-quiet" href="#library">Game library</a>
      </div>
    </section>
  );
}

function RoundFeedback({ feedback, round, win, atEnd, onRetry, onContinue, onReveal }) {
  const focus = useRef(null);
  const incorrect = feedback.type === 'incorrect';
  const revealed = feedback.type === 'revealed';
  useEffect(() => { focus.current?.focus(); }, [feedback.type]);

  return (
    <div className={'round-feedback' + (incorrect ? ' review-error' : '')} ref={focus} tabIndex={-1}
      aria-label={incorrect ? 'Try again' : revealed ? 'Solution' : win}>
      <div className="feedback-copy">
        <Icon as={incorrect ? CircleAlert : revealed ? Lightbulb : CheckCircle2} size={23} />
        <div>
          <strong>{incorrect ? 'Try again' : revealed ? 'Solution' : win}</strong>
          <p>{incorrect ? feedback.message : round.explain}</p>
          {!incorrect && round.edits && <ul>
            {round.edits.filter(([, revision]) => revision).map(([line, revision]) => <li key={line}>{revision}</li>)}
          </ul>}
        </div>
      </div>
      <div className="board-actions">
        {incorrect ? (
          <>
            <Action onClick={onRetry}>Try again</Action>
            <button type="button" className="button button-quiet" onClick={onReveal}>Show solution</button>
          </>
        ) : <Action onClick={onContinue}>{atEnd ? 'See results' : 'Next round'}</Action>}
      </div>
    </div>
  );
}

function LegacyGame({ game, best, onComplete }) {
  const [rounds, setRounds] = useState(() => [...scenarios[game.id]]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [assisted, setAssisted] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [points, setPoints] = useState([]);
  const [finished, setFinished] = useState(false);
  const roundTitle = useRef(null);
  const round = rounds[roundIndex];
  const [Board, variant, win] = boards[game.id];
  const atEnd = roundIndex === rounds.length - 1;

  useEffect(() => {
    if (!finished) roundTitle.current?.focus({ preventScroll: roundIndex === 0 && attempt === 0 });
  }, [roundIndex, attempt, finished]);

  function check(correct, message) {
    if (feedback) return;
    setFeedback(correct
      ? { type: 'correct', score: attempt || assisted ? 1 : 2 }
      : { type: 'incorrect', message });
  }

  function reveal() {
    setFeedback({ type: 'revealed', score: 0 });
  }

  function retry() {
    setAttempt(attempt + 1);
    setFeedback(null);
  }

  function next() {
    const nextPoints = [...points, feedback.score];
    setPoints(nextPoints);
    if (atEnd) {
      onComplete(game.id, nextPoints.reduce((total, value) => total + value, 0));
      setFinished(true);
      return;
    }
    setAttempt(0);
    setAssisted(false);
    setHintOpen(false);
    setFeedback(null);
    setRoundIndex(roundIndex + 1);
  }

  function replay() {
    setRounds(shuffle(scenarios[game.id]));
    setRoundIndex(0);
    setAttempt(0);
    setAssisted(false);
    setHintOpen(false);
    setFeedback(null);
    setPoints([]);
    setFinished(false);
  }

  return (
    <>
          {finished ? <GameSummary game={game} rounds={rounds} points={points} best={best} onReplay={replay} /> : (
            <>
              <div className="round-progress">
                <span>Round {roundIndex + 1} of {rounds.length}</span>
                <progress value={points.length} max={rounds.length} aria-label="Completed rounds" />
              </div>
              <div className="round-heading">
                <h2 ref={roundTitle} tabIndex={-1}>{round.title}</h2>
                <p>{round.brief}</p>
              </div>
              <fieldset className="play-board" disabled={Boolean(feedback)}>
                <legend className="visually-hidden">Play this round</legend>
                <Board key={roundIndex + ':' + attempt} round={round} variant={variant} onCheck={check} onAssist={() => setAssisted(true)} />
              </fieldset>
              {feedback ? <RoundFeedback feedback={feedback} round={round} win={win} atEnd={atEnd}
                onRetry={retry} onContinue={next} onReveal={reveal} /> : (
                <details className="round-help">
                  <summary><Icon as={Lightbulb} size={16} /> Need help?</summary>
                  {round.hint && <>
                    {hintOpen ? <p>{round.hint}</p> : <button type="button" className="button button-quiet" onClick={() => { setAssisted(true); setHintOpen(true); }}>Show hint</button>}
                  </>}
                  <button type="button" className="button button-quiet" onClick={reveal}>Show solution</button>
                </details>
              )}
            </>
          )}
    </>
  );
}
