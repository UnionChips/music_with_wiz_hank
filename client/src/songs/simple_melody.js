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
  let t = 0;
  const push = (s, note, f, dur = 1) => {
    notes.push(n(id++, s, note, f, t, dur));
    t += dur;
  };

  // First-position G-major melody with open G/D strings and correct fingers.
  push('D', 'G', 3, 1);
  push('A', 'A', 0, 1);
  push('A', 'B', 1, 1);
  push('A', 'A', 0, 1);
  push('D', 'G', 3, 1);
  push('A', 'A', 0, 1);
  push('A', 'B', 1, 1);
  push('A', 'A', 0, 1);

  push('D', 'G', 3, 1);
  push('A', 'A', 0, 1);
  push('A', 'B', 1, 1);
  push('A', 'A', 0, 1);
  push('D', 'G', 3, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 1);
  push('D', 'G', 3, 2);

  return notes;
})();

export const SIMPLE_META = {
  id: 'simple_demo',
  title: 'Baseball Song',
  composer: 'Traditional',
  key: 'G',
};
