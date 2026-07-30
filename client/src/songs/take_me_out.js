/**
 * "Take Me Out to the Ball Game" — Jack Norworth / Albert Von Tilzer (1908).
 * Public-domain chorus, first-position violin in G major (3/4 waltz).
 *
 * Melody is the standard sing-along contour (C-major lead sheet transposed
 * to G): repeated openers, phrase-ending holds, rising "one-two-three strikes"
 * scale, final cadence on D.
 *
 * Authoring tempo: 72 BPM (quarter = 833ms). Playback scales via tempo control.
 * A lively ballpark feel is ~100–120 BPM on the tempo dial.
 */

const Q = 833; // ms per quarter at 72 BPM
const LEAD_IN = 1200;

/**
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
 * Full chorus in G major, first position.
 *
 * Pitch map (concert):
 *   G3 open G · A3 1 · B3 2 · C4 3 on G
 *   D4 open D · E4 1 · F#4 2.5 · G4 3 · A4 4 on D
 *   A4 also open A when the line sits higher
 */
export const TAKE_ME_OUT_NOTES = (() => {
  const notes = [];
  let id = 1;
  let t = 0; // running beat cursor (quarters)

  const push = (string, note, finger, dur = 1) => {
    notes.push(n(id++, string, note, finger, t, dur));
    t += dur;
  };

  // ── "Take me out to the ball game" ────────────────────────────────────
  // G G G | D B E | D —
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'D', 0, 1);
  push('G', 'B', 2, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 2);

  // ── "Take me out with the crowd" ──────────────────────────────────────
  // G G G | D B D | C —
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'D', 0, 1);
  push('G', 'B', 2, 1);
  push('D', 'D', 0, 1);
  push('G', 'C', 3, 2);

  // ── "Buy me some peanuts and Cracker Jack" ────────────────────────────
  // B B B | B A G | A B C —
  push('G', 'B', 2, 1);
  push('G', 'B', 2, 1);
  push('G', 'B', 2, 1);
  push('G', 'B', 2, 1);
  push('G', 'A', 1, 1);
  push('G', 'G', 0, 1);
  push('G', 'A', 1, 1);
  push('G', 'B', 2, 1);
  push('G', 'C', 3, 2);

  // ── "I don't care if I never get back" ────────────────────────────────
  // D D D | E D C | B A G —
  push('D', 'D', 0, 1);
  push('D', 'D', 0, 1);
  push('D', 'D', 0, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 1);
  push('G', 'C', 3, 1);
  push('G', 'B', 2, 1);
  push('G', 'A', 1, 1);
  push('G', 'G', 0, 2);

  // ── "Let me root, root, root for the home team" ───────────────────────
  // G G G | G G D | B E D —
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'D', 0, 1);
  push('G', 'B', 2, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 2);

  // ── "If they don't win it's a shame" ──────────────────────────────────
  // G G G | D B D | C —
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'D', 0, 1);
  push('G', 'B', 2, 1);
  push('D', 'D', 0, 1);
  push('G', 'C', 3, 2);

  // ── "For it's one, two, three strikes, you're out" ────────────────────
  // B C D | E F# G —
  push('G', 'B', 2, 1);
  push('G', 'C', 3, 1);
  push('D', 'D', 0, 1);
  push('D', 'E', 1, 1);
  push('D', 'F#', 2.5, 1);
  push('D', 'G', 3, 2);

  // ── "At the old ball game" ────────────────────────────────────────────
  // A G F# | E D ——
  push('A', 'A', 0, 1);
  push('D', 'G', 3, 1);
  push('D', 'F#', 2.5, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 3);

  return notes;
})();

/** Lyric / section cues aligned to note onsets (authoring ms). */
export const TAKE_ME_OUT_SECTIONS = [
  { time: LEAD_IN - 200, text: 'Take me out to the ball game' },
  { time: LEAD_IN + 8 * Q, text: 'Take me out with the crowd' },
  { time: LEAD_IN + 16 * Q, text: 'Buy me some peanuts and Cracker Jack' },
  { time: LEAD_IN + 26 * Q, text: "I don't care if I never get back" },
  { time: LEAD_IN + 36 * Q, text: 'Let me root, root, root for the home team' },
  { time: LEAD_IN + 46 * Q, text: "If they don't win it's a shame" },
  { time: LEAD_IN + 54 * Q, text: "For it's one, two, three strikes, you're out" },
  { time: LEAD_IN + 60 * Q, text: 'At the old ball game' },
];

export const TAKE_ME_OUT_META = {
  id: 'take_me_out',
  title: 'Take Me Out to the Ball Game',
  shortTitle: 'Baseball Song',
  composer: 'Jack Norworth / Albert Von Tilzer',
  key: 'G major',
  defaultTempo: 108,
  description: 'Public-domain ballpark chorus in first position (G major, 3/4).',
  history: 'Written in 1908; the chorus is the traditional 7th-inning stretch song.',
  techniques: 'First position · Open strings · F# half-finger on D · 3/4 waltz feel',
  timeSignature: '3/4',
};

export default { notes: TAKE_ME_OUT_NOTES, meta: TAKE_ME_OUT_META, sections: TAKE_ME_OUT_SECTIONS };
