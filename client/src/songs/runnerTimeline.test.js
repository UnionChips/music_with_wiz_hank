import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { collapseRestTime, isRestNote } from './runnerTimeline.js';

const catalog = JSON.parse(
    readFileSync(new URL('./staticCatalog.json', import.meta.url), 'utf8'),
);

function ordered(notes) {
    return [...notes].sort(
        (left, right) =>
            (Number(left.startTime) || 0) - (Number(right.startTime) || 0) ||
            (Number(left.id) || 0) - (Number(right.id) || 0),
    );
}

test('rest symbols are not part of the note runner source', () => {
    const hero = readFileSync(
        new URL('../components/ViolinGuitarHero.jsx', import.meta.url),
        'utf8',
    );
    assert.doesNotMatch(hero, /𝄽/);
    assert.match(hero, /collapseRestTime/);
    assert.match(hero, /isRestNote/);
});

test('collapsing rests closes the gap and leaves sounding notes untouched', () => {
    for (const song of catalog) {
        const before = song.notes.map((note) => note.startTime);
        const collapsed = collapseRestTime(song.notes);
        assert.deepEqual(
            song.notes.map((note) => note.startTime),
            before,
            song.id,
        );
        assert.equal(
            collapsed.length,
            song.notes.filter((note) => !isRestNote(note)).length,
            song.id,
        );
        assert.ok(
            collapsed.every((note) => !isRestNote(note)),
            song.id,
        );
        const source = ordered(song.notes).filter((note) => !isRestNote(note));
        let removed = 0;
        let index = 0;
        for (const note of ordered(song.notes)) {
            if (isRestNote(note)) {
                removed += Math.max(0, Number(note.duration) || 0);
                continue;
            }
            assert.equal(collapsed[index].pitch, note.pitch, song.id);
            assert.equal(collapsed[index].id, note.id, song.id);
            assert.equal(
                collapsed[index].startTime,
                Math.max(0, (Number(note.startTime) || 0) - removed),
                song.id,
            );
            assert.equal(
                collapsed[index].duration,
                source[index].duration,
                song.id,
            );
            index += 1;
        }
    }
});

test('the rests after gret. are removed from the runner timeline', () => {
    const song = catalog.find((item) => item.id === 'someone-to-watch-over-me');
    const notes = ordered(song.notes);
    const gret = notes.find((note) => note.lyric === 'gret.');
    const gretIndex = notes.indexOf(gret);
    const following = notes.slice(gretIndex + 1);
    const rests = [];
    for (const note of following) {
        if (!isRestNote(note)) break;
        rests.push(note);
    }
    assert.equal(rests.length, 2);
    const restMs = rests.reduce((sum, note) => sum + note.duration, 0);
    assert.ok(restMs > 1500);

    const next = following.find((note) => !isRestNote(note));
    const gap = next.startTime - (gret.startTime + gret.duration);
    assert.ok(gap > 1500, `expected dead rest time, gap was ${gap}`);

    const collapsed = collapseRestTime(song.notes);
    const playedGret = collapsed.find((note) => note.lyric === 'gret.');
    const playedNext = collapsed.find(
        (note) => note.lyric === next.lyric && note.id === next.id,
    );
    const playedGap =
        playedNext.startTime - (playedGret.startTime + playedGret.duration);
    assert.ok(Math.abs(playedGap - (gap - restMs)) <= 2);
    assert.ok(
        Math.abs(playedGap) <= 2,
        `runner still waits ${playedGap}ms after gret.`,
    );
});
