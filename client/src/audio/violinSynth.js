/**
 * Realistic-ish bowed-string viotin simulation (Web Audio API).
 *
 * Pure audio module — timeline / scrolling UI should import this and not rewrite canvas logic.
 * Techniques: harmonic partials, body formants, bow noise, vibrato, slow bow attack.
 */

const FINGERBOARD_FREQ = {
  // Open + fingers 1–4 in first position (natural tapes only)
  G: [196.0, 220.0, 246.94, 261.63, 293.66],
  D: [293.66, 329.63, 349.23, 392.0, 440.0],
  A: [440.0, 493.88, 523.25, 587.33, 659.25],
  E: [659.25, 698.46, 783.99, 880.0, 987.77],
};

const OPEN_STRING_FREQ = {
  G: 196.0,
  D: 293.66,
  A: 440.0,
  E: 659.25,
};

/** Semitones from open string for first-position note letters (incl. accidentals). */
const NOTE_SEMITONES = {
  G: { G: 0, 'G#': 1, Ab: 1, A: 2, 'A#': 3, Bb: 3, B: 4, C: 5, 'C#': 6, Db: 6, D: 7 },
  D: { D: 0, 'D#': 1, Eb: 1, E: 2, F: 3, 'F#': 4, Gb: 4, G: 5, 'G#': 6, Ab: 6, A: 7 },
  A: { A: 0, 'A#': 1, Bb: 1, B: 2, C: 3, 'C#': 4, Db: 4, D: 5, 'D#': 6, Eb: 6, E: 7 },
  E: { E: 0, F: 1, 'F#': 2, Gb: 2, G: 3, 'G#': 4, Ab: 4, A: 5, 'A#': 6, Bb: 6, B: 7 },
};

const NOTE_LETTER_FREQ = {
  G: 392.0,
  A: 440.0,
  B: 493.88,
  C: 523.25,
  D: 587.33,
  E: 659.25,
  F: 698.46,
  'F#': 739.99,
  Gb: 739.99,
  'C#': 554.37,
  Db: 554.37,
  Eb: 622.25,
  'D#': 622.25,
  Bb: 466.16,
  'A#': 466.16,
  'G#': 415.3,
  Ab: 415.3,
};

const SEMITONE_RATIO = 2 ** (1 / 12);

let sharedCtx = null;
let sharedMasterVolume = 1;

export function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    sharedCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function setMasterVolume(v) {
  sharedMasterVolume = Math.max(0, Math.min(2, Number(v) || 0));
}

/**
 * Map articulation to tone color / bow length — but keep written rhythm.
 *
 * Duration is the real-time note length (seconds) already scaled by tempo.
 * Articulation only trims/extends *within* that rhythmic slot:
 *   - staccato ≈ 55% of the slot
 *   - normal   ≈ 90% (small re-attack gap)
 *   - legato   ≈ 100% (connects into the next attack)
 *
 * Never clamps absolute seconds (that destroyed tempo-accurate half/eighth notes).
 */
export function resolvePlaybackProfile(noteSpec, opts = {}) {
  // Allow very short notes (e.g. 160 BPM sixteenths); Web Audio needs a tiny floor.
  const duration = Math.max(0.04, opts.duration ?? 0.85);
  const velocity = Math.min(1, Math.max(0.05, opts.velocity ?? 0.85));
  const note = typeof noteSpec === 'number' ? null : noteSpec;
  const string = note?.string ? String(note.string).toUpperCase() : '';
  const noteName = note?.note ? String(note.note).replace(/[0-9]/g, '') : '';
  const isHigh = string === 'E' || string === 'A' || noteName === 'E' || noteName === 'F';
  const hasAccidental = /[#b]/.test(noteName);
  const legato = Boolean(opts.legato);
  const staccato = Boolean(opts.staccato);

  let resolvedDuration = duration;
  let resolvedVelocity = velocity;
  let glideTime = 0;

  if (staccato) {
    // Short bow: leave silence for the rest of the beat
    resolvedDuration = Math.max(0.04, duration * 0.55);
    resolvedVelocity = Math.min(1, Math.max(0.85, velocity + 0.07));
    glideTime = 0;
  } else if (legato) {
    // Full slot + tiny over-ring so the next note can overlap cleanly
    resolvedDuration = Math.max(0.04, duration * 1.02);
    resolvedVelocity = Math.max(0.3, Math.min(0.9, velocity * 0.92 - (hasAccidental ? 0.03 : 0)));
    glideTime = Math.min(0.045, Math.max(0.008, duration * 0.06));
  } else {
    // Slight gap between bowed notes so rhythm stays clear
    resolvedDuration = Math.max(0.04, duration * 0.9);
    resolvedVelocity = Math.min(0.95, Math.max(0.25, resolvedVelocity));
    glideTime = Math.min(0.02, duration * 0.02);
  }

  if (string === 'G' || string === 'D') {
    resolvedVelocity = Math.min(0.95, resolvedVelocity + 0.03);
  }
  if (isHigh) {
    resolvedVelocity = Math.max(0.2, resolvedVelocity - 0.02);
  }

  return {
    duration: resolvedDuration,
    velocity: resolvedVelocity,
    glideTime,
  };
}

/** Normalize note letter so "f#" / "F#4" → "F#", "bb" → "Bb". */
function normalizeNoteLetter(note) {
  const raw = String(note || 'A').replace(/[0-9]/g, '').trim();
  if (!raw) return 'A';
  const base = raw.charAt(0).toUpperCase();
  const acc = raw.slice(1);
  if (acc === '#') return `${base}#`;
  if (acc.toLowerCase() === 'b') return `${base}b`;
  return base + acc;
}

/** Resolve Hz from a timeline note { string, note, finger }. */
export function noteToFrequency({ string, note, finger } = {}) {
  const str = String(string || '').toUpperCase();
  const letter = normalizeNoteLetter(note);
  const fIdx = Number(finger);

  // Whole-finger natural tapes: use the fixed first-position table.
  if (
    FINGERBOARD_FREQ[str] &&
    Number.isInteger(fIdx) &&
    fIdx >= 0 &&
    FINGERBOARD_FREQ[str][fIdx] != null
  ) {
    return FINGERBOARD_FREQ[str][fIdx];
  }

  // Half-fingers / accidentals: open string × semitone steps (F# on D, etc.).
  const semis = NOTE_SEMITONES[str]?.[letter];
  if (OPEN_STRING_FREQ[str] != null && Number.isFinite(semis)) {
    return OPEN_STRING_FREQ[str] * SEMITONE_RATIO ** semis;
  }

  // Fractional finger with no letter map: interpolate from open by ~semitone steps.
  if (OPEN_STRING_FREQ[str] != null && Number.isFinite(fIdx) && fIdx > 0) {
    // Natural tape semis roughly 0,2,4,5,7 for fingers 0–4 → scale finger×1.75
    const approxSemis = fIdx <= 4 ? [0, 2, 4, 5, 7][Math.round(fIdx)] ?? fIdx * 1.75 : fIdx * 1.75;
    // Prefer exact half-finger: 1.5→3, 2.5→4 on D/A-style strings when letter missing
    const semiFromFinger = Number.isInteger(fIdx)
      ? approxSemis
      : fIdx * 2; // 1.5→3, 2.5→5 is slightly sharp on some strings; letter path preferred
    return OPEN_STRING_FREQ[str] * SEMITONE_RATIO ** semiFromFinger;
  }

  return NOTE_LETTER_FREQ[letter] || NOTE_LETTER_FREQ[letter.charAt(0)] || 440;
}

/**
 * Play a single bowed viotin note.
 * @param {object|number} noteSpec - { string, note, finger } or raw Hz
 * @param {{ duration?: number, velocity?: number }} [opts]
 * @returns {{ stop: Function } | null}
 */
export function playViolinNote(noteSpec, opts = {}) {
  const ctx = getAudioContext();
  if (!ctx) return null;

  // If caller already resolved a profile (duration/velocity/glideTime), trust it —
  // re-running articulation math would double-stretch note lengths.
  const profile =
    opts.profileResolved === true
      ? {
          duration: Math.max(0.04, opts.duration ?? 0.85),
          velocity: Math.min(1, Math.max(0.05, opts.velocity ?? 0.85)),
          glideTime: Math.max(0, opts.glideTime ?? 0),
        }
      : resolvePlaybackProfile(noteSpec, opts);
  const duration = profile.duration;
  const velocity = profile.velocity;
  const glideTime = profile.glideTime;
  const freq = typeof noteSpec === 'number' ? noteSpec : noteToFrequency(noteSpec);

  const now = ctx.currentTime;
  const end = now + duration;
  // Envelope scales with note length so short notes don't get a fixed 0.22s release
  // (which used to make eighths sound like mushy long tones).
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  const attack = Math.min(
    duration * 0.28,
    Math.max(0.012, 0.03 + (1 - velocity) * 0.08 + (glideTime > 0 ? 0.015 : 0))
  );
  const release = Math.min(duration * 0.35, Math.max(0.03, 0.05 + duration * 0.08));
  const sustainLevel = 0.28 * velocity * sharedMasterVolume;
  const peakLevel = 0.32 * velocity * sharedMasterVolume;
  const decayEnd = Math.min(now + attack + Math.min(0.1, duration * 0.2), end - release * 0.5);
  const sustainEnd = Math.max(decayEnd, end - release);
  master.gain.exponentialRampToValueAtTime(peakLevel, now + attack);
  master.gain.exponentialRampToValueAtTime(sustainLevel, decayEnd);
  master.gain.setValueAtTime(sustainLevel, sustainEnd);
  master.gain.exponentialRampToValueAtTime(0.0001, end + Math.min(0.04, release * 0.4));
  master.connect(ctx.destination);

  // Tone bus: warm lowpass into direct + body formants
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.setValueAtTime(2800 + freq * 0.35, now);
  tone.Q.value = 0.65;

  const direct = ctx.createGain();
  direct.gain.value = 0.58;
  tone.connect(direct);
  direct.connect(master);

  // Approximate viotin body / air resonances
  const formants = [
    { f: 280, q: 1.1, g: 0.85 },
    { f: 450, q: 2.2, g: 0.5 },
    { f: 900, q: 2.8, g: 0.32 },
    { f: 1900, q: 3.5, g: 0.18 },
    { f: 2800, q: 4.5, g: 0.1 },
  ];
  formants.forEach(({ f, q, g }) => {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = q;
    const gNode = ctx.createGain();
    gNode.gain.value = g * 0.7;
    tone.connect(bp);
    bp.connect(gNode);
    gNode.connect(master);
  });

  // Vibrato LFO (left-hand expression) — modulates fundamental only
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 4.2 + Math.min(1.8, velocity * 2.4);
  const vibDepth = ctx.createGain();
  vibDepth.gain.value = freq * (0.004 + velocity * 0.0012 + glideTime * 0.05);
  lfo.connect(vibDepth);
  lfo.start(now);
  lfo.stop(end + 0.05);

  // Harmonic stack: bowed string partials with falling energy
  const partials = [
    { mult: 1, type: 'sine', amp: 0.44 },
    { mult: 2, type: 'sine', amp: 0.18 },
    { mult: 3, type: 'sine', amp: 0.1 },
    { mult: 4, type: 'triangle', amp: 0.06 },
    { mult: 5, type: 'sine', amp: 0.04 },
    { mult: 6, type: 'sine', amp: 0.02 },
  ];

  partials.forEach(({ mult, type, amp }, i) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    const base = freq * mult;
    const detuneCents = mult === 1 ? 0 : i % 2 === 0 ? 2.5 : -2;
    const startFreq = mult === 1 ? base * (1 - Math.min(0.006, glideTime * 0.12)) : base;
    osc.frequency.setValueAtTime(startFreq, now);
    if (mult === 1 && glideTime > 0.001) {
      osc.frequency.linearRampToValueAtTime(base, now + Math.min(0.06, glideTime + 0.01));
    }
    osc.detune.setValueAtTime(detuneCents, now);
    if (mult === 1) {
      vibDepth.connect(osc.frequency);
    }
    const g = ctx.createGain();
    g.gain.value = amp;
    osc.connect(g);
    g.connect(tone);
    osc.start(now);
    osc.stop(end + 0.05);
  });

  // Short bow-hair grit on attack
  const noiseDur = Math.min(0.11, duration * 0.22);
  const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * noiseDur), ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = Math.min(1600, freq * 2);
  noiseFilter.Q.value = 1.3;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.035 * velocity, now + 0.012);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + noiseDur);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(now);
  noise.stop(now + noiseDur + 0.02);

  let stopped = false;
  return {
    stop() {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      } catch {
        /* ignore */
      }
    },
  };
}

/** Play from a frequency string like "440.00 Hz". */
export function playViolinHz(hz, opts) {
  const n = typeof hz === 'string' ? parseFloat(hz) : hz;
  if (!Number.isFinite(n)) return null;
  return playViolinNote(n, opts);
}


