import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
    LED_POSITIONS_PER_STRING,
    ledSequenceForNotes,
} from './lessonLeds.js';
import { ledIndex } from './fingerboard.js';

const require = createRequire(import.meta.url);
const { getSong, listPublicSongs } = require(
    '../../../backend/src/services/songCatalog.js',
);

const OPEN_MIDI = { 3: 55, 2: 62, 1: 69, 0: 76 };

test('the lighted board is 25 positions, not a 24-position count', () => {
    // Semitone 24 is the 25th LED on a string (open through two octaves).
    // A 24-position map would reject it. Leave VIOTIN_SEMITONES_PER_STRING
    // at 25. This theme does not use that top LED.
    assert.equal(LED_POSITIONS_PER_STRING, 25);
    assert.equal(ledIndex(0, 24), 24);
    assert.equal(ledIndex(1, 0), 25);
    assert.equal(ledIndex(3, 24), 99);
    assert.equal(ledIndex(0, 25), -1);
});

test('the Game of Thrones demo stays off the public catalog and lights valid LEDs', () => {
    const song = getSong('game-of-thrones-theme');
    assert.equal(song.privateDemo, true);
    assert.equal(song.key, 'C minor');
    assert.equal(song.defaultTempo, 90);
    assert.equal(
        listPublicSongs('viotin').some(
            (item) => item.id === 'game-of-thrones-theme',
        ),
        false,
    );

    assert.deepEqual(
        song.notes.slice(0, 5).map((note) => note.pitch),
        ['C4', 'Eb4', 'F4', 'G4', 'C5'],
    );

    const lights = ledSequenceForNotes(song.notes);
    assert.equal(lights.length, song.notes.length);
    assert.ok(lights.every(Boolean));

    for (const light of lights) {
        const note = song.notes.find((item) => item.id === light.id);
        const midi = light.midi;
        const semitone = midi - OPEN_MIDI[Number(note.string)];
        assert.equal(light.semitone, semitone);
        assert.ok(midi >= 55 && midi <= 76);
        assert.ok(semitone >= 0 && semitone <= 6);
        assert.ok(light.semitone < 24);
        assert.equal(
            light.index,
            light.stringIndex * LED_POSITIONS_PER_STRING + light.semitone,
        );
        assert.ok(light.index >= 0 && light.index < 100);
        assert.equal(light.mode, 2);
    }

    const lowG = lights.find((light) => light.pitch === 'G3');
    assert.equal(lowG.index, 0);
    const highC = lights.find((light) => light.pitch === 'C5');
    assert.equal(highC.stringIndex, 2);
    assert.equal(highC.semitone, 3);
    assert.equal(highC.index, 53);
});
