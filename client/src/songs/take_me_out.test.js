import test from 'node:test';
import assert from 'node:assert/strict';
import { TAKE_ME_OUT_NOTES } from './take_me_out.js';

test('take_me_out opening phrase uses a singable G-major contour', () => {
  const opening = TAKE_ME_OUT_NOTES.slice(0, 7).map(
    (note) => `${note.note}:${note.string}:${note.finger}`,
  );

  assert.deepEqual(opening, [
    'G:D:3',
    'A:D:1',
    'B:D:2',
    'A:D:1',
    'G:G:0',
    'D:D:0',
    'D:D:0',
  ]);
});
