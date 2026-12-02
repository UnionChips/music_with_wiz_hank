import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyLocalFourMelody, normalizeMelodyNotes } from './localMelody.js';

const guideSong = {
    id: 'four',
    title: 'Four (Miles Davis)',
    defaultTempo: 176,
    notes: [
        { id: 1, pitch: 'Db4', role: 'guide-tone', chord: 'Gbmaj7', bar: 1 },
    ],
    sections: [{ id: 'a', bars: [1, 8] }],
};

test('a missing local file leaves the guide-tone chart alone', () => {
    assert.equal(applyLocalFourMelody(guideSong, null), guideSong);
    assert.equal(
        applyLocalFourMelody(
            { id: 'take-five', notes: [] },
            { notes: [{ pitch: 'C4' }] },
        ).id,
        'take-five',
    );
});

test('a local file replaces the staff notes and keeps the chord chart', () => {
    const song = applyLocalFourMelody(guideSong, {
        notes: [
            { pitch: 'Bb3', beats: 0.5 },
            { pitch: 'C4', beats: 0.5 },
            { pitch: 'D4', beats: 1 },
        ],
    });
    assert.equal(song.melodySource, 'local');
    assert.deepEqual(song.chartNotes, guideSong.notes);
    assert.deepEqual(
        song.notes.map((note) => [note.pitch, note.string, note.finger]),
        [
            ['Bb3', 3, 1.5],
            ['C4', 3, 3],
            ['D4', 2, 0],
        ],
    );
    assert.ok(song.notes.every((note) => note.pitch !== 'G2'));
    assert.equal(song.defaultTempo, 176);
});

test('the committed example is a short placeholder, not a lead sheet', () => {
    const example = JSON.parse(
        readFileSync(
            new URL('./four.melody.example.json', import.meta.url),
            'utf8',
        ),
    );
    assert.equal(example.notes.length, 3);
    assert.match(example.notice, /not the melody of Four/i);
    assert.deepEqual(
        example.notes.map((note) => note.pitch),
        ['G3', 'rest', 'C4'],
    );
    const normalized = normalizeMelodyNotes(example.notes);
    assert.equal(normalized[2].string, 3);
    assert.equal(normalized[2].finger, 3);
    assert.equal(normalized[1].role, 'rest');
});
