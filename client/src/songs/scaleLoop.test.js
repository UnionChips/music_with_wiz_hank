import test from 'node:test';
import assert from 'node:assert/strict';
import { buildScaleNotes, parseKey } from './scaleLoop.js';

const fingers = {
    Eb4: { string: 2, finger: 0.5 },
    F4: { string: 2, finger: 2 },
    G4: { string: 2, finger: 3 },
    Ab4: { string: 2, finger: 3.5 },
    Bb4: { string: 1, finger: 0.5 },
    C5: { string: 1, finger: 2 },
    D5: { string: 1, finger: 3 },
    Eb5: { string: 1, finger: 3.5 },
};

test('Eb major is one octave from Eb4 up and back down', () => {
    const notes = buildScaleNotes('Eb major', (pitch) => fingers[pitch]);
    assert.deepEqual(
        notes.map((note) => note.pitch),
        ['Eb4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5', 'D5', 'Eb5', 'D5', 'C5', 'Bb4', 'Ab4', 'G4', 'F4'],
    );
    assert.equal(notes[0].finger, 0.5);
    assert.equal(notes[0].string, 2);
    assert.ok(notes.every((note) => note.duration === notes[0].duration));
    const end = notes.at(-1).startTime + notes.at(-1).duration;
    const starts = notes.map((note) => note.startTime);
    assert.deepEqual(starts, starts.map((_, index) => index * notes[0].duration));
    assert.equal(end, notes.length * notes[0].duration);
});

test('Db major is one octave from Db4 up and back down', () => {
    const notes = buildScaleNotes('Db major');
    assert.deepEqual(
        notes.map((note) => note.pitch),
        ['Db4', 'Eb4', 'F4', 'Gb4', 'Ab4', 'Bb4', 'C5', 'Db5', 'C5', 'Bb4', 'Ab4', 'Gb4', 'F4', 'Eb4'],
    );
});

test('other keys stay inside G3 to A5', () => {
    for (const key of ['C major', 'G major', 'G minor', 'A minor', 'Gb major', 'E minor pentatonic', '1 sharp']) {
        const notes = buildScaleNotes(key);
        assert.ok(notes.length >= 8, key);
        assert.equal(parseKey(key) != null, true);
        for (const note of notes) {
            const midi = notePitchMidi(note.pitch);
            assert.ok(midi >= 55 && midi <= 81, `${key} ${note.pitch}`);
        }
    }
});

function notePitchMidi(pitch) {
    const match = pitch.match(/^([A-G](?:#|b)?)(\d)$/);
    const pc = {
        C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
        'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
    }[match[1]];
    return (Number(match[2]) + 1) * 12 + pc;
}
