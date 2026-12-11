
export const cases = [
  { title: 'Clear approach', brief: 'A boat needs a pilot. Listen to the call, light its slip and send the pilot.', hint: 'East is right of Pier 2 on this map. A clear call needs no tuning.', source: 'South', slip: 'East', masked: false },
  { title: 'Two calls in the fog', brief: 'Two crews are on the same channel. One needs a pilot. Find its location before the fog closes.', hint: 'Find the bearing that carries trouble. The spoken location tells you where to point the lamp.', source: 'South', slip: 'East', masked: true },
  { title: 'The other side of Pier 2', brief: 'A new call comes in over the safe boat. Find the crew that needs help and send the pilot there.', hint: 'A North signal can name the West slip. Treat the bearing and slip as separate clues.', source: 'North', slip: 'West', masked: true },
];

export function startBearing() {
  return { beat: 0, focus: 'Shared', aim: null, captions: false, message: '', arrival: null };
}

export function radioSignal(fixture, focus) {
  const { source, slip, masked } = fixture;
  const direction = slip.toLowerCase();
  const urgent = source + ': Moon here. We need a pilot. We are ' + direction + ' of Pier 2.';
  const other = source === 'North' ? 'South' : 'North';
  const safe = other + ': Dawn here. We are safe.';
  if (focus === 'Shared') {
    if (masked) return { file:'shared', lines: [safe, source + ': Moon here. We need a pilot. We are [static].'] };
    return { file: 'moon-' + direction, lines: [urgent] };
  }
  return focus === source ? { file: 'moon-' + direction, lines: [urgent] } : { file: 'dawn', lines: [safe] };
}

export function bearingMove(fixture, state, { type, target }) {
  if (state.outcome) return state;
  if (type === 'captions') return { ...state, captions: !state.captions, usedCaptions: true };
  const beat = state.beat + 1;
  const remaining = 3 - beat;
  if (type === 'focus' && ['North', 'South'].includes(target) && target !== state.focus) {
    return { ...state, beat, focus: target, message: 'Receiver tuned ' + target + '. Listen to the isolated call.', outcome: expired(remaining) };
  }
  if (type === 'aim' && ['East','West'].includes(target) && target !== state.aim) {
    return { ...state, beat, aim: target, message: 'The light reaches the ' + target + ' slip.', outcome: expired(remaining) };
  }
  if (type !== 'launch' || !state.aim) return state;
  const success = state.aim === fixture.slip;
  return {
    ...state, beat, arrival: state.aim,
    outcome: {
      title: success ? 'Pilot alongside Moon' : 'Moon still waiting',
      text: 'The pilot reaches the ' + state.aim + ' slip. Moon called from ' + fixture.slip.toLowerCase() + ' of Pier 2.' + (state.usedCaptions ? ' Captions used.' : ''),
      success,
    },
  };
}

function expired(remaining) {
  return remaining === 0 ? { title: 'Approach closed', text: 'Fog closes the approach. Save one beat to launch after aiming the light.', success: false } : null;
}
