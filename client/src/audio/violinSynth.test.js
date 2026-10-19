import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePlaybackProfile } from './viotinSynth.js';

test('resolvePlaybackProfile keeps written rhythm for normal notes', () => {
  // Quarter note at 72 BPM ≈ 0.833s — should stay near that, not clamp to 0.55–1.3
  const profile = resolvePlaybackProfile(
    { string: 'A', note: 'A', finger: 0 },
    { duration: 0.833, velocity: 0.7 }
  );

  assert.ok(profile.duration > 0.7, 'quarter notes should stay near written length');
  assert.ok(profile.duration < 0.9, 'normal notes leave a small re-attack gap, not longer than written');
});

test('resolvePlaybackProfile preserves half-note length (no absolute clamp)', () => {
  // Half note at 72 BPM ≈ 1.667s — old code clamped long notes to ≤1.3s
  const profile = resolvePlaybackProfile(
    { string: 'D', note: 'D', finger: 0 },
    { duration: 1.667, velocity: 0.7 }
  );

  assert.ok(profile.duration > 1.4, 'half notes must not be clamped to ~1.3s');
  assert.ok(profile.duration <= 1.667 * 1.05, 'half notes should not be stretched beyond the slot');
});

test('resolvePlaybackProfile preserves eighth-note length at tempo', () => {
  // Eighth at 72 BPM ≈ 0.417s — old code floored everything to 0.2s min then legato-stretched
  const profile = resolvePlaybackProfile(
    { string: 'E', note: 'E', finger: 0 },
    { duration: 0.417, velocity: 0.85, staccato: true }
  );

  assert.ok(profile.duration < 0.3, 'staccato eighths should be short within their slot');
  assert.ok(profile.duration > 0.15, 'staccato eighths still sound as a real bow stroke');
  assert.ok(profile.velocity > 0.85, 'staccato notes should feel brighter');
});

test('resolvePlaybackProfile legato connects without inventing long tones', () => {
  // Eighth with legato: must stay near 0.417s, NOT jump to ≥0.7s
  const profile = resolvePlaybackProfile(
    { string: 'A', note: 'A', finger: 0 },
    { duration: 0.417, velocity: 0.7, legato: true }
  );

  assert.ok(profile.duration < 0.5, 'legato must not stretch eighths into long notes');
  assert.ok(profile.duration >= 0.417, 'legato fills the full written slot');
  assert.ok(profile.glideTime > 0.005, 'legato includes a gentle glide');
  assert.ok(profile.velocity < 0.9, 'legato notes feel a bit softer');
});

test('resolvePlaybackProfile scales with fast tempo (no 0.2s floor mangling)', () => {
  // Eighth at 144 BPM ≈ 0.208s
  const profile = resolvePlaybackProfile(
    { string: 'G', note: 'G', finger: 0 },
    { duration: 0.208, velocity: 0.8 }
  );

  assert.ok(profile.duration < 0.22, 'fast eighths stay short');
  assert.ok(profile.duration > 0.1, 'fast eighths are still audible');
});

