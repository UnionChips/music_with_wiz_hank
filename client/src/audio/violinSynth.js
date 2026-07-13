/**
 * Realistic-ish bowed-string violin simulation (Web Audio API).
 *
 * Pure audio module — timeline / scrolling UI should import this and not rewrite canvas logic.
 * Techniques: harmonic partials, body formants, bow noise, vibrato, slow bow attack.
 */

const FINGERBOARD_FREQ = {
  // Open + fingers 1–4 in first position
  G: [196.0, 220.0, 246.94, 261.63, 293.66],
  D: [293.66, 329.63, 349.23, 392.0, 440.0],
  A: [440.0, 493.88, 523.25, 587.33, 659.25],
  E: [659.25, 698.46, 783.99, 880.0, 987.77],
};

const NOTE_LETTER_FREQ = {
  G: 392.0,
  A: 440.0,
  B: 493.88,
  C: 523.25,
  D: 587.33,
  E: 659.25,
  F: 698.46,
};

let sharedCtx = null;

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

/** Resolve Hz from a timeline note { string, note, finger }. */
export function noteToFrequency({ string, note, finger } = {}) {
  const str = String(string || '').toUpperCase();
  const fIdx = Number(finger);
  if (FINGERBOARD_FREQ[str] && Number.isFinite(fIdx) && FINGERBOARD_FREQ[str][fIdx] != null) {
    return FINGERBOARD_FREQ[str][fIdx];
  }
  const letter = String(note || 'A').replace(/[0-9]/g, '').toUpperCase();
  return NOTE_LETTER_FREQ[letter] || 440;
}

/**
 * Play a single bowed violin note.
 * @param {object|number} noteSpec - { string, note, finger } or raw Hz
 * @param {{ duration?: number, velocity?: number }} [opts]
 * @returns {{ stop: Function } | null}
 */
export function playViolinNote(noteSpec, opts = {}) {
  const ctx = getAudioContext();
  if (!ctx) return null;

  const duration = Math.max(0.2, opts.duration ?? 0.85);
  const velocity = Math.min(1, Math.max(0.05, opts.velocity ?? 0.85));
  const freq = typeof noteSpec === 'number' ? noteSpec : noteToFrequency(noteSpec);

  const now = ctx.currentTime;
  const end = now + duration;

  // Master envelope — bow contact (slow attack), sustain, soft release
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.26 * velocity, now + 0.08);
  master.gain.exponentialRampToValueAtTime(0.2 * velocity, now + 0.2);
  master.gain.setValueAtTime(0.2 * velocity, end - 0.2);
  master.gain.exponentialRampToValueAtTime(0.0001, end);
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

  // Approximate violin body / air resonances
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
  lfo.frequency.value = 5.4;
  const vibDepth = ctx.createGain();
  vibDepth.gain.value = freq * 0.0055;
  lfo.connect(vibDepth);
  lfo.start(now);
  lfo.stop(end + 0.05);

  // Harmonic stack: bowed string partials with falling energy
  const partials = [
    { mult: 1, type: 'sawtooth', amp: 0.38 },
    { mult: 1, type: 'sine', amp: 0.3 },
    { mult: 2, type: 'sine', amp: 0.16 },
    { mult: 3, type: 'sine', amp: 0.09 },
    { mult: 4, type: 'triangle', amp: 0.055 },
    { mult: 5, type: 'sine', amp: 0.035 },
  ];

  partials.forEach(({ mult, type, amp }, i) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    const base = freq * mult;
    const detuneCents = mult === 1 ? 0 : i % 2 === 0 ? 2.5 : -2;
    osc.frequency.setValueAtTime(base, now);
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
