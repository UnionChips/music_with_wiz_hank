/**
 * Handel Passacaglia (from Suite in G minor, HWV 432) — full first-position
 * viotin tutorial: ground theme + five variations + reprise.
 *
 * Authoring tempo: 72 BPM (quarter = 833ms). Playback scales via tempo control.
 * Fingerings stay in first position (open–4). Flats use half-finger placement
 * where they fall between open strings and first fingers (Bb on G, Eb on D).
 */

const Q = 833; // ms per quarter at 72 BPM
const E = Q / 2; // eighth
const LEAD_IN = 1800;

/**
 * Build a timed note.
 * @param {number} beat - onset in quarter-note beats from the first note
 * @param {number} durationBeats - written length in quarter-note beats
 */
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

/**
 * Full Passacaglia note list.
 * Form: Theme (8 bars) → Var I–V → Theme reprise.
 */
export const PASSACAGLIA_NOTES = (() => {
  const notes = [];
  let id = 1;
  let t = 0; // running beat cursor (quarters)

  const push = (string, note, finger, dur = 1) => {
    notes.push(n(id++, string, note, finger, t, dur));
    t += dur;
  };

  // ── Theme — ground bass pattern (Handel), 3/4 feel as quarters ─────────
  // G F Eb D | C Bb A D | G F Eb D | C Bb A D
  const theme = () => {
    push('G', 'G', 0, 1);
    push('D', 'F', 1.5, 1);
    push('D', 'Eb', 0.5, 1);
    push('D', 'D', 0, 1);
    push('G', 'C', 3, 1);
    push('G', 'Bb', 1.5, 1);
    push('G', 'A', 1, 1);
    push('D', 'D', 0, 1);
  };
  theme();
  theme();

  // ── Variation I — eighth-note fill on the ground ───────────────────────
  // Each half-bar becomes two eighths
  const varI = [
    ['G', 'G', 0],
    ['G', 'A', 1],
    ['D', 'F', 1.5],
    ['D', 'G', 3],
    ['D', 'Eb', 0.5],
    ['D', 'F', 1.5],
    ['D', 'D', 0],
    ['D', 'E', 1],
    ['G', 'C', 3],
    ['D', 'D', 0],
    ['G', 'Bb', 1.5],
    ['G', 'C', 3],
    ['G', 'A', 1],
    ['G', 'Bb', 1.5],
    ['D', 'D', 0],
    ['D', 'E', 1],
  ];
  varI.forEach(([s, note, f]) => push(s, note, f, 0.5));
  // second pass of var I (repeat figure)
  varI.forEach(([s, note, f]) => push(s, note, f, 0.5));

  // ── Variation II — climbing the A & E strings ──────────────────────────
  const varII = [
    ['A', 'A', 0, 0.5],
    ['A', 'B', 1, 0.5],
    ['A', 'C', 2, 0.5],
    ['A', 'D', 3, 0.5],
    ['A', 'E', 4, 1],
    ['E', 'E', 0, 0.5],
    ['E', 'F', 0.5, 0.5],
    ['E', 'G', 2, 0.5],
    ['E', 'A', 3, 0.5],
    ['E', 'G', 2, 0.5],
    ['E', 'F', 0.5, 0.5],
    ['E', 'E', 0, 1],
    ['A', 'E', 4, 0.5],
    ['A', 'D', 3, 0.5],
    ['A', 'C', 2, 0.5],
    ['A', 'B', 1, 0.5],
    ['A', 'A', 0, 1],
    ['D', 'A', 4, 0.5],
    ['D', 'G', 3, 0.5],
    ['D', 'F', 1.5, 0.5],
    ['D', 'E', 1, 0.5],
    ['D', 'D', 0, 1],
  ];
  varII.forEach(([s, note, f, d]) => push(s, note, f, d));

  // ── Variation III — string-crossing arpeggios (G minor colors) ─────────
  const varIII = [
    ['G', 'G', 0],
    ['D', 'D', 0],
    ['A', 'Bb', 0.5],
    ['D', 'D', 0],
    ['G', 'G', 0],
    ['D', 'D', 0],
    ['A', 'A', 0],
    ['D', 'D', 0],
    ['G', 'Bb', 1.5],
    ['D', 'D', 0],
    ['A', 'C', 2],
    ['D', 'D', 0],
    ['G', 'A', 1],
    ['D', 'D', 0],
    ['A', 'A', 0],
    ['E', 'E', 0],
  ];
  // two bars of arpeggios in eighths, twice
  for (let rep = 0; rep < 2; rep++) {
    varIII.forEach(([s, note, f]) => push(s, note, f, 0.5));
  }

  // ── Variation IV — long bowed half-notes (sing the line) ───────────────
  push('A', 'D', 3, 2);
  push('A', 'C', 2, 2);
  push('A', 'Bb', 0.5, 2);
  push('A', 'A', 0, 2);
  push('D', 'G', 3, 2);
  push('D', 'F', 1.5, 2);
  push('D', 'Eb', 0.5, 2);
  push('D', 'D', 0, 2);

  // ── Variation V — running scale flourishes ─────────────────────────────
  const scaleUp = [
    ['G', 'G', 0],
    ['G', 'A', 1],
    ['G', 'Bb', 1.5],
    ['G', 'C', 3],
    ['D', 'D', 0],
    ['D', 'E', 1],
    ['D', 'F', 1.5],
    ['D', 'G', 3],
    ['A', 'A', 0],
    ['A', 'Bb', 0.5],
    ['A', 'C', 2],
    ['A', 'D', 3],
    ['A', 'E', 4],
    ['E', 'E', 0],
    ['E', 'F', 0.5],
    ['E', 'G', 2],
  ];
  scaleUp.forEach(([s, note, f]) => push(s, note, f, 0.5));
  // descend
  [...scaleUp].reverse().forEach(([s, note, f]) => push(s, note, f, 0.5));

  // ── Theme reprise + final cadence ──────────────────────────────────────
  theme();
  // Cadence: G – D – G (open strings + resolution)
  push('G', 'G', 0, 1);
  push('D', 'D', 0, 1);
  push('A', 'A', 0, 1);
  push('G', 'G', 0, 2);

  return notes;
})();

/** Section markers for the lyric / cue stream (instrumental tutorial). */
export const PASSACAGLIA_SECTIONS = [
  { time: LEAD_IN - 200, text: 'Theme' },
  { time: LEAD_IN + 8 * Q, text: 'Theme' },
  { time: LEAD_IN + 16 * Q, text: 'Variation I' },
  { time: LEAD_IN + 24 * Q, text: 'Variation I' },
  { time: LEAD_IN + 32 * Q, text: 'Variation II' },
  { time: LEAD_IN + 45 * Q, text: 'Variation III' },
  { time: LEAD_IN + 61 * Q, text: 'Variation IV' },
  { time: LEAD_IN + 77 * Q, text: 'Variation V' },
  { time: LEAD_IN + 93 * Q, text: 'Theme' },
  { time: LEAD_IN + 101 * Q, text: 'Finale' },
];

export const PASSACAGLIA_META = {
  id: 'passacaglia',
  title: 'Passacaglia (Handel) — Full Song',
  shortTitle: 'Passacaglia',
  composer: 'G. F. Handel',
  key: 'G minor',
  defaultTempo: 72,
  description:
    'Full first-position tutorial: theme, five variations, and reprise.',
  history: 'From Suite in G minor, HWV 432. A ground bass theme with five spectacular variations.',
  techniques: 'Playing in first position • String crossing • Arpeggios • Scale runs',
  timeSignature: '3/4',
};

// silence unused const warning in some bundlers
void E;
