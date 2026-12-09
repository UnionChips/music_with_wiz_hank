import test from 'node:test';
import assert from 'node:assert/strict';
import {
    distanceFromNutMm,
    ledCount,
    ledIndex,
    placementForMidi,
    previewLed,
    studioStringToDevice,
} from './fingerboard.js';

test('open string sits on the nut and the octave is half the string', () => {
    assert.equal(distanceFromNutMm(0), 0);
    assert.ok(Math.abs(distanceFromNutMm(12) - 164) < 0.001);
    assert.ok(Math.abs(distanceFromNutMm(24) - 246) < 0.001);
    const first = 328 * (1 - 2 ** (-1 / 12));
    assert.ok(Math.abs(distanceFromNutMm(1) - first) < 1e-9);
});

test('string-major order walks one string before the next', () => {
    assert.equal(ledCount(), 100);
    assert.equal(ledIndex(0, 0), 0);
    assert.equal(ledIndex(0, 24), 24);
    assert.equal(ledIndex(1, 0), 25);
    assert.equal(ledIndex(3, 24), 99);
    assert.equal(ledIndex(-1, 0), -1);
    assert.equal(ledIndex(0, 25), -1);
});

test('fret-major order and a shorter board are configurable', () => {
    assert.equal(ledIndex(0, 0, { order: 'fret-major' }), 0);
    assert.equal(ledIndex(1, 0, { order: 'fret-major' }), 1);
    assert.equal(ledIndex(0, 1, { order: 'fret-major' }), 4);
    assert.equal(ledCount({ semitonesPerString: 13 }), 52);
    assert.equal(ledIndex(1, 0, { semitonesPerString: 13 }), 13);
});

test('notes land on the highest string that can play them', () => {
    assert.deepEqual(placementForMidi(55), { stringIndex: 0, semitone: 0 });
    assert.deepEqual(placementForMidi(69), { stringIndex: 2, semitone: 0 });
    assert.deepEqual(placementForMidi(72), { stringIndex: 2, semitone: 3 });
    assert.deepEqual(placementForMidi(100), { stringIndex: 3, semitone: 24 });
    assert.equal(placementForMidi(40), null);
});

test('a lesson fingering is kept when the pitch fits that string', () => {
    assert.equal(studioStringToDevice(0), 3);
    assert.equal(studioStringToDevice(3), 0);
    assert.deepEqual(placementForMidi(69, { studioString: 2 }), {
        stringIndex: 1,
        semitone: 7,
    });
});

test('tuner and lesson colors follow the five-cent rule', () => {
    const green = previewLed(
        'tune',
        { valid: true, midi: 69, cents: 0, note: 'A4' },
        null,
    );
    assert.equal(green.name, 'green');
    assert.equal(green.index, 50);
    const flat = previewLed(
        'tune',
        { valid: true, midi: 69, cents: -8, note: 'A4' },
        null,
    );
    assert.equal(flat.name, 'red');
    const sharp = previewLed(
        'tune',
        { valid: true, midi: 69, cents: 8, note: 'A4' },
        null,
    );
    assert.equal(sharp.name, 'blue');
    assert.equal(
        previewLed(
            'tune',
            { valid: true, midi: 69, cents: 5, note: 'A4' },
            null,
        ).name,
        'green',
    );
    assert.equal(previewLed('tune', { valid: false }, null), null);

    const waiting = previewLed(
        'lesson',
        { valid: false },
        { midi: 72, stringIndex: 2, semitone: 3, note: 'C5' },
    );
    assert.equal(waiting.name, 'amber');
    assert.equal(waiting.index, 53);
    const hit = previewLed(
        'lesson',
        { valid: true, midi: 72, cents: 2, note: 'C5' },
        { midi: 72, stringIndex: 2, semitone: 3, note: 'C5' },
    );
    assert.equal(hit.name, 'green');
    assert.equal(hit.index, 53);
    const wrong = previewLed(
        'lesson',
        { valid: true, midi: 55, cents: 0, note: 'G3' },
        { midi: 72, stringIndex: 2, semitone: 3, note: 'C5' },
    );
    assert.equal(wrong.name, 'amber');
    assert.equal(wrong.index, 53);
    assert.equal(
        previewLed('off', { valid: true, midi: 69, cents: 0 }, null),
        null,
    );
});
