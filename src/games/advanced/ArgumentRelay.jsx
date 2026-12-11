import { RadioTower, Scissors } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { nodeName, runSegment, segments, signalEvidence, startSegment } from './argument.js';
import './quality-advanced.css';

function Assembly({ fixture, state, act }) {
  const narrow = signalEvidence(fixture,state,'narrow');
  const broad = signalEvidence(fixture,state,'broad');
  return (
    <section className="signal-editor">
      <div className="signal-onair">
        <div><Icon as={RadioTower} size={18} /> <strong>Broadcast desk</strong><span>{state.credits} challenges left</span></div>
        <ul>
          <li data-live={narrow.length >= fixture.support}><strong>{fixture.nodes.narrow}</strong><span>{narrow.length} independent sources, needs {fixture.support}</span><progress aria-label="Measured claim support" max={fixture.support} value={narrow.length} /></li>
          <li data-live={broad.length >= fixture.burden} data-risk><strong>{fixture.nodes.broad}</strong><span>{broad.length} independent sources, airs at {fixture.burden}</span><progress aria-label="Broad claim support" max={fixture.burden} value={broad.length} /></li>
        </ul>
      </div>
      <Readout>{state.message}</Readout>
      <div className="signal-links">
        <h3>Support paths</h3>
        <ol>
          {fixture.edges.map((edge,index) => {
            const cut = state.cuts.includes(index) || state.removed.includes(edge.from);
            return (
              <li key={index} data-cut={cut}>
                <strong>{nodeName(fixture,edge.from)} → {nodeName(fixture,edge.to)}</strong>
                <p>{edge.line}</p>
                <Control disabled={cut || !state.credits} onClick={() => act({ type:'cut', index })}>
                  {cut ? 'Off air' : 'Challenge link ' + (index + 1)}
                </Control>
              </li>
            );
          })}
        </ol>
      </div>
      <details className="round-help signal-sources">
        <summary>Source register</summary>
        {Object.entries(fixture.sources).map(([id,source]) => (
          <div key={id}>
            <strong>{source.title}</strong><p>{source.line}</p>
            <Control disabled={!state.credits || state.removed.includes(id)} onClick={() => act({ type:'withdraw', id })}>
              <Icon as={Scissors} size={15} /> Withdraw {source.title.toLowerCase()}
            </Control>
          </div>
        ))}
      </details>
      <button type="button" className="button button-primary" onClick={() => act({ type:'air' })}>Send to air</button>
    </section>
  );
}

export default function ArgumentRelay() {
  return <Mission cases={segments} reset={startSegment} transition={runSegment} Board={Assembly} />;
}
