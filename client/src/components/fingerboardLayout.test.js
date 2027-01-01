import test from 'node:test';
import assert from 'node:assert/strict';
import { tapeCenter, yForSemitone } from './ViolinFingerboard.jsx';

test('finger dots sit on the retaped lines and half steps sit between them', () => {
    assert.equal(yForSemitone(2), tapeCenter(0));
    assert.equal(yForSemitone(3), tapeCenter(1));
    assert.equal(yForSemitone(5), tapeCenter(2));
    assert.equal(yForSemitone(7), tapeCenter(3));
    assert.equal(yForSemitone(9), tapeCenter(4));
    assert.equal(yForSemitone(10), tapeCenter(5));
    assert.equal(yForSemitone(12), tapeCenter(6));
    assert.equal(yForSemitone(14), tapeCenter(7));
    assert.equal(yForSemitone(4), (tapeCenter(1) + tapeCenter(2)) / 2);
    const first = tapeCenter(0);
    const secondBefore = 136.2;
    assert.ok(Math.abs(tapeCenter(1) - (secondBefore - 0.15 * (secondBefore - first))) < 0.01);
    assert.equal(tapeCenter(2), 180.8);
    assert.equal(yForSemitone(11), (tapeCenter(5) + tapeCenter(6)) / 2);
    assert.ok(tapeCenter(0) < 80, '1st finger moved up toward the nut');
    assert.ok(tapeCenter(2) - tapeCenter(1) < tapeCenter(1) - tapeCenter(0));
    const lowerGaps = [3, 4, 5, 6, 7].map((index) => tapeCenter(index) - tapeCenter(index - 1));
    for (const gap of lowerGaps) {
        assert.ok(Math.abs(gap - lowerGaps[0]) < 0.01);
        assert.ok(gap > 28, '5th and 6th labels have room');
    }
    assert.ok(yForSemitone(16) > tapeCenter(7));
});
