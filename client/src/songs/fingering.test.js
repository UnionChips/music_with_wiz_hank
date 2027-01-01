import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    PITCH_MAP,
    fingerOnString,
    alternateStringSpots,
    fingeringProblem,
    preferredFingering,
} from './violinFingering.js';
import { PASSACAGLIA_NOTES } from './passacaglia.js';
import { SIMPLE_NOTES } from './simple_melody.js';
import { TAKE_ME_OUT_NOTES } from './take_me_out.js';

const OCTAVE = {
    G: { G: 'G3', A: 'A3', Bb: 'Bb3', C: 'C4' },
    D: { D: 'D4', Eb: 'Eb4', E: 'E4', F: 'F4', G: 'G4', A: 'A4' },
    A: { A: 'A4', Bb: 'Bb4', B: 'B4', C: 'C5', D: 'D5', E: 'E5' },
    E: { E: 'E5', F: 'F5', G: 'G5', A: 'A5' },
};

test('the note-runner map is the first-position convention', () => {
    assert.deepEqual(preferredFingering('A#4'), { string: 1, finger: 0.5 });
    assert.deepEqual(preferredFingering('C#5'), { string: 1, finger: 2.5 });
    assert.deepEqual(preferredFingering('F#4'), { string: 2, finger: 2.5 });
    assert.deepEqual(preferredFingering('F4'), { string: 2, finger: 2 });
    assert.deepEqual(preferredFingering('Bb3'), { string: 3, finger: 2 });
    assert.deepEqual(preferredFingering('B3'), { string: 3, finger: 2.5 });
    assert.equal(fingerOnString('G', 'B3'), fingerOnString('D', 'F#4'));
    assert.equal(fingerOnString('G', 'Bb3'), fingerOnString('A', 'C5'));
    assert.deepEqual(preferredFingering('C4'), { string: 3, finger: 3 });
    assert.deepEqual(preferredFingering('F5'), { string: 0, finger: 0.5 });
    assert.deepEqual(preferredFingering('F#5'), { string: 0, finger: 1 });
    assert.deepEqual(preferredFingering('B5'), { string: 0, finger: 4 });
    assert.equal(fingerOnString('D', 'C4'), null);
    for (const [pitch, placed] of Object.entries(PITCH_MAP)) {
        assert.deepEqual(placed, preferredFingering(pitch), pitch);
    }
});

function problemsFor(title, notes, pitchOf) {
    const problems = [];
    notes.forEach((note, index) => {
        const pitch = pitchOf(note);
        const expected = fingerOnString(note.string, pitch);
        if (expected == null) {
            problems.push(
                `${title} #${note.id ?? index} ${pitch} cannot be played on ${note.string}`,
            );
            return;
        }
        if (note.finger !== expected) {
            problems.push(
                `${title} #${note.id ?? index} ${pitch} on ${note.string} finger ${note.finger}, expected ${expected}`,
            );
        }
    });
    return problems;
}

test('client song charts use the finger for each written string', () => {
    const problems = [
        ...problemsFor('passacaglia', PASSACAGLIA_NOTES, (note) => {
            const pitch = OCTAVE[note.string]?.[note.note];
            assert.ok(pitch, `${note.string} ${note.note}`);
            return pitch;
        }),
        ...problemsFor('simple melody', SIMPLE_NOTES, (note) => {
            const pitch = OCTAVE[note.string]?.[note.note];
            assert.ok(pitch, `${note.string} ${note.note}`);
            return pitch;
        }),
        ...problemsFor(
            'take me out',
            TAKE_ME_OUT_NOTES,
            (note) => note.pitch,
        ),
    ];
    assert.deepEqual(problems, []);
});

test('alternate string spots tag Position 1 or Position 2 with fingers 1-8', () => {
    const cb6 = alternateStringSpots({ pitch: 'Cb6', string: 0 });
    assert.deepEqual(
        cb6.map((spot) => [spot.string, spot.finger, spot.positionLabel, spot.semi]),
        [
            [1, 8, 'Pos 2 · 8', 14],
            [2, '', 'Pos 2 · beyond 8th line', 21],
        ],
    );
    assert.deepEqual(alternateStringSpots({ pitch: 'C#7', string: 0 }), []);
    const f5 = alternateStringSpots({ pitch: 'F5', string: 0 });
    assert.ok(f5.some((spot) => spot.string === 1 && spot.positionLabel === 'Pos 2 · 4.5'));
    assert.ok(f5.every((spot) => spot.string > 0 && spot.semi <= 21));
    assert.deepEqual(alternateStringSpots({ pitch: 'G3', string: 3 }), []);
});

test('the bundled studio catalog matches the same fingering', () => {
    const songs = JSON.parse(
        readFileSync(new URL('./staticCatalog.json', import.meta.url), 'utf8'),
    );
    const problems = [];
    for (const song of songs) {
        if (song.instrument !== 'viotin') continue;
        for (const note of song.notes) {
            const problem = fingeringProblem(note);
            if (problem) problems.push(`${song.id} #${note.id} ${problem}`);
        }
    }
    assert.deepEqual(problems, []);
});
