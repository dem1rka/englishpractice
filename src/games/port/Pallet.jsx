
import { Box, Droplets, Radio, Truck } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { cases, loadTotal, palletMove, startPallet, stock } from './pallet.js';

export default function Pallet() {
  return <Mission cases={cases} reset={startPallet} transition={palletMove} Board={PalletBoard} />;
}

function PalletBoard({ state, act, fixture }) {
  const weight = loadTotal(state.bays.flat(), 'kg');
  return (
    <div className="port-stack">
      <div className="port-meter"><strong>{weight} / 5 kg on the cart</strong><meter aria-label="Cart weight" min={0} max={Math.max(weight, 5)} value={weight} /></div>
      <div className="port-scene pallet-scene" data-loaded={state.outcome?.success}>
        {state.bays.map((items, bay) => <section className="pallet-bay" key={bay}>
          <h4>Bay {bay + 1} <small>{loadTotal(items, 'slots')} / {bay === 0 ? fixture.slots : 2} slots</small></h4>
          {items.length ? <ul>{items.map(id => <li key={id}><button type="button" className="pallet-remove" onClick={() => act({ type: 'remove', id })}>Remove {stock[id].name}</button></li>)}</ul> : <p>Empty</p>}
        </section>)}
        <Icon as={Truck} className="pallet-truck" size={34} />
      </div>
      <Readout>{state.message || 'Select a package, then choose its bay. Tap a packed item to remove it.'}</Readout>
      <div className="port-actions">
        {Object.entries(stock).map(([id, item]) => (
          <Control key={id} pressed={state.selected === id} onClick={() => act({ type: 'select', id })}>
            <span><Icon as={item.water ? Droplets : id.includes('radio') || id === 'cased' ? Radio : Box} size={15} /> {item.name}</span>
            <small>{item.kg} kg · {item.slots} {item.slots === 1 ? 'slot' : 'slots'}{item.water ? ' · ' + item.water + (item.water === 1 ? ' bottle' : ' bottles') : ''}</small>
            {(item.loose || id === 'cased') && <small>{item.loose ? 'Loose water' : 'Waterproof'}</small>}
          </Control>
        ))}
      </div>
      <div className="board-actions">
        <Control onClick={() => act({ type: 'place', bay: 0 })}>Place in Bay 1</Control>
        <Control onClick={() => act({ type: 'place', bay: 1 })}>Place in Bay 2</Control>
        <button type="button" className="button button-primary" onClick={() => act({ type: 'send' })}>Push the cart</button>
      </div>
    </div>
  );
}
