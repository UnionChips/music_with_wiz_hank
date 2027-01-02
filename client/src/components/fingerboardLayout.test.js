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
    assert.equal(yForSemitone(6), (tapeCenter(2) + tapeCenter(3)) / 2);
    assert.equal(yForSemitone(8), (tapeCenter(3) + tapeCenter(4)) / 2);
    assert.equal(yForSemitone(11), (tapeCenter(5) + tapeCenter(6)) / 2);

    const firstBefore = 62.6;
    const secondPlaced = 136.2 - 0.15 * (136.2 - firstBefore);
    const thirdPlaced = 180.8;
    const thirdCloser = secondPlaced + (thirdPlaced - secondPlaced) * 0.8;
    const shift = (secondPlaced - firstBefore) * 0.2;
    const second = secondPlaced - shift;
    const thirdBefore = thirdCloser - shift;
    const first = firstBefore - (firstBefore - 18) * 0.10;
    const third = thirdBefore - (thirdBefore - second) * 0.07;
    assert.ok(Math.abs(tapeCenter(0) - first) < 0.01);
    assert.ok(Math.abs(tapeCenter(1) - second) < 0.01);
    assert.ok(Math.abs(tapeCenter(2) - third) < 0.01);

    const gap = (432 - thirdPlaced) / 5;
    const fifthPlaced = thirdPlaced + gap * 2;
    const sixthPlaced = thirdPlaced + gap * 3;
    const wholeStep = second - firstBefore;
    const fourth = thirdBefore + wholeStep;
    const lift = (thirdPlaced + gap) - fourth;
    const fifth = (fifthPlaced + sixthPlaced) / 2 - ((sixthPlaced - fifthPlaced) * 0.9) / 2 - lift;
    const sixthBefore = (fifthPlaced + sixthPlaced) / 2 + ((sixthPlaced - fifthPlaced) * 0.9) / 2 - lift;
    const sixth = sixthBefore - (sixthBefore - fifth) * 0.04;
    assert.ok(lift > 0);
    assert.ok(Math.abs(tapeCenter(3) - fourth) < 0.01);
    assert.ok(Math.abs(tapeCenter(4) - fifth) < 0.01);
    assert.ok(Math.abs(tapeCenter(5) - sixth) < 0.01);
    assert.ok(Math.abs(tapeCenter(6) - (thirdPlaced + gap * 4 - lift)) < 0.01);
    assert.ok(Math.abs(tapeCenter(7) - (432 - lift)) < 0.01);
    assert.ok(yForSemitone(21) > tapeCenter(7));
});
