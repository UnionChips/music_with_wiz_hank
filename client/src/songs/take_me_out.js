/**
 * "Take Me Out to the Ball Game" — Jack Norworth / Albert Von Tilzer (1908).
 * Public-domain chorus, first-position viotin in C major (3/4 waltz).
 *
 * Melody uses the standard C-major lead-sheet opening: C C C | G E A G.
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
 * Map (stringName, noteName) -> pitch with octave for ViotinGuitarHero compatibility
 * Uses first-position mapping in C major:
 * - G string: G3, A3, B3, C4
 * - D string: D4, E4, F#4, G4
 * - A string: A4 (open), B4, C5, D5
 * - E string: E5, F5, G5, A5
 */
function noteToPitch(stringName, noteName) {
  const pitchMap = {
    'G': { 'G': 'G3', 'A': 'A3', 'B': 'B3', 'C': 'C4' },
    'D': { 'D': 'D4', 'E': 'E4', 'F': 'F4', 'F#': 'F#4', 'G': 'G4', 'A': 'A4' },
    'A': { 'A': 'A4', 'B': 'B4', 'C': 'C5', 'D': 'D5' },
    'E': { 'E': 'E5', 'F#': 'F#5', 'G': 'G5', 'A': 'A5' },
  };
  return pitchMap[stringName]?.[noteName] || 'G3';
}

/**
 * Wrapper for `n()` that automatically converts note to pitch notation
 */
function note(id, string, noteName, finger, beat, durationBeats = 1) {
  // Use the higher A5 on the E string so the A sits in the requested octave.
  const isHighA = string === 'A' && noteName === 'A';
  const pitch = isHighA ? 'A5' : noteToPitch(string, noteName);
  return {
    id,
    string: isHighA ? 0 : { 'G': 3, 'D': 2, 'A': 1, 'E': 0 }[string],
    pitch,
    finger: isHighA ? 3 : finger,
    startTime: Math.round(LEAD_IN + beat * Q),
    duration: Math.round(durationBeats * Q),
  };
}

/**
 * Full chorus in C major, first position.
 *
 * Pitch map (concert):
 *   G3 open G · A3 1 · B3 2.5 · C4 3 on G
 *   D4 open D · E4 1 · F#4 2.5 · G4 3 · A4 4 on D
 *   A4 also open A when the line sits higher
 */
export const TAKE_ME_OUT_NOTES = (() => {
  const notes = [];
  let id = 1;
  let t = 0; // running beat cursor (quarters)

  const push = (string, noteName, finger, dur = 1) => {
    notes.push(note(id++, string, noteName, finger, t, dur));
    t += dur;
  };

  // ── "Take me out to the ball game" ────────────────────────────────────
  // C4 -> higher C5 -> A4 -> G4 -> F4 -> E4 -> D4
  push('G', 'C', 3, 1);
  push('A', 'C', 2, 1);
  push('A', 'A', 0, 1);
  push('D', 'G', 3, 1);
  push('D', 'F', 2, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 2);

  // ── "Take me out with the crowd" ──────────────────────────────────────
  // C4 -> higher C5 -> A4 -> G4 -> F4 -> E4 -> D4
  push('G', 'C', 3, 1);
  push('A', 'C', 2, 1);
  push('A', 'A', 0, 1);
  push('D', 'G', 3, 1);
  push('D', 'F', 2, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 2);

  // ── "Buy me some peanuts and Cracker Jack" ────────────────────────────
  // B B B | B A G | A B C —
  push('G', 'B', 2.5, 1);
  push('G', 'B', 2.5, 1);
  push('G', 'B', 2.5, 1);
  push('G', 'B', 2.5, 1);
  push('G', 'A', 1, 1);
  push('G', 'G', 0, 1);
  push('G', 'A', 1, 1);
  push('G', 'B', 2.5, 1);
  push('G', 'C', 3, 2);

  // ── "I don't care if I never get back" ────────────────────────────────
  // D D D | E D C | B A G —
  push('D', 'D', 0, 1);
  push('D', 'D', 0, 1);
  push('D', 'D', 0, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 1);
  push('G', 'C', 3, 1);
  push('G', 'B', 2.5, 1);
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
  push('G', 'B', 2.5, 1);
  push('D', 'E', 1, 1);
  push('D', 'D', 0, 2);

  // ── "If they don't win it's a shame" ──────────────────────────────────
  // G G G | D B D | C —
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'G', 3, 1);
  push('D', 'D', 0, 1);
  push('G', 'B', 2.5, 1);
  push('D', 'D', 0, 1);
  push('G', 'C', 3, 2);

  // ── "For it's one, two, three strikes, you're out" ────────────────────
  // B C D | E F# G —
  push('G', 'B', 2.5, 1);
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
  key: 'C major',
  defaultTempo: 108,
  description: 'Public-domain ballpark chorus in first position (C major, 3/4).',
  history: 'Written in 1908; the chorus is the traditional 7th-inning stretch song.',
  techniques: 'First position · Open strings · F# half-finger on D · 3/4 waltz feel',
  timeSignature: '3/4',
};

export default { notes: TAKE_ME_OUT_NOTES, meta: TAKE_ME_OUT_META, sections: TAKE_ME_OUT_SECTIONS };

