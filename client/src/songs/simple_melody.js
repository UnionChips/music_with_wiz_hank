const Q = 833; // authoring quarter note (matches passacaglia base)
const LEAD_IN = 800;

function n(id, string, note, finger, beat, durationBeats = 1) {
  return {
    id,
    string,
    note,
    finger,
    targetTime: Math.round(LEAD_IN + beat * Q),
    durationBeats,
  };
}

export const SIMPLE_NOTES = (() => {
  const notes = [];
  let id = 1;
  let t = 0; // quarters
  const push = (s, note, f, dur = 1) => {
    notes.push(n(id++, s, note, f, t, dur));
    t += dur;
  };

  // Sing-along melody: simple stepwise rise, small lift, then a settling cadence
  push('A', 'G', 0, 1);
  push('A', 'A', 1, 1);
  push('A', 'B', 2, 1);
  push('A', 'A', 1, 1);
  push('D', 'G', 0, 1);
  push('D', 'A', 1, 1);
  push('D', 'B', 2, 1);
  push('D', 'A', 1, 1);

  push('A', 'G', 0, 1);
  push('A', 'A', 1, 1);
  push('A', 'B', 2, 1);
  push('A', 'A', 1, 1);
  push('D', 'G', 0, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 1);

  push('A', 'G', 0, 2);

  return notes;
})();

export const SIMPLE_META = {
  id: 'simple_demo',
  title: 'Baseball Song',
  composer: 'Traditional',
  key: 'G',
};
