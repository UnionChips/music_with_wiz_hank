import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    buildSheet,
    clefForNotes,
    expectedSheetPitches,
    fifthsForKey,
    sheetRhythmicPitches,
    sheetSource,
} from './sheetMusic.js';

const catalog = JSON.parse(
    readFileSync(new URL('./staticCatalog.json', import.meta.url), 'utf8'),
);

test('key signatures follow the lesson key', () => {
    assert.equal(fifthsForKey('C major'), 0);
    assert.equal(fifthsForKey('G major'), 1);
    assert.equal(fifthsForKey('Eb major'), -3);
    assert.equal(fifthsForKey('Db major'), -5);
    assert.equal(fifthsForKey('Gb major'), -6);
    assert.equal(fifthsForKey('G minor'), -2);
    assert.equal(fifthsForKey('A minor'), 0);
    assert.equal(fifthsForKey('E minor pentatonic'), 1);
    assert.equal(fifthsForKey('1 sharp'), 1);
});

test('every song on main has a complete sheet with the lesson pitches', () => {
    for (const song of catalog) {
        const sheet = buildSheet(song);
        assert.equal(sheet.title, song.title, song.id);
        assert.ok(sheet.systems.length > 0, song.id);
        assert.deepEqual(
            sheetRhythmicPitches(sheet),
            expectedSheetPitches(song.notes),
            song.id,
        );
        const noteCount = sheet.systems.reduce(
            (sum, system) =>
                sum +
                system.measures.reduce(
                    (inner, measure) => inner + measure.notes.length,
                    0,
                ),
            0,
        );
        assert.ok(
            noteCount >=
                song.notes.filter(
                    (note) => note.pitch !== 'rest' && note.role !== 'rest',
                ).length,
            song.id,
        );
    }
});

test('MusicXML songs and lesson-only songs each name their sheet source', () => {
    const itHad = catalog.find((song) => song.id === 'it-had-to-be-you');
    const sweet = catalog.find((song) => song.id === 'sweet-lorraine');
    const birthday = catalog.find((song) => song.id === 'happy-birthday');
    assert.match(sheetSource(itHad), /MusicXML/);
    assert.match(sheetSource(sweet), /MusicXML/);
    assert.match(buildSheet(itHad).source, /MusicXML/);
    assert.match(sheetSource(birthday), /Lesson score/);
    assert.equal(buildSheet(itHad).clef, 'treble');
    assert.equal(buildSheet(birthday).timeSignature, '3/4');
});

test('low guitar exercises use the bass clef and violin songs use treble', () => {
    const blues = catalog.find((song) => song.id === 'robotiar-blues-lick');
    const river = catalog.find((song) => song.id === 'river-of-dreams');
    const watch = catalog.find(
        (song) => song.id === 'someone-to-watch-over-me',
    );
    assert.equal(clefForNotes(blues.notes), 'bass');
    assert.equal(buildSheet(blues).clef, 'bass');
    assert.equal(buildSheet(river).clef, 'bass');
    assert.equal(buildSheet(watch).clef, 'treble');
});

test('the sheet keeps the written rests after gret.', () => {
    const song = catalog.find((item) => item.id === 'someone-to-watch-over-me');
    const sheet = buildSheet(song);
    const measures = sheet.systems.flatMap((system) => system.measures);
    const gretMeasure = measures.find((measure) =>
        measure.notes.some((note) => note.lyric === 'gret.'),
    );
    assert.ok(gretMeasure, 'gret. is on the sheet');
    const gret = gretMeasure.notes.find((note) => note.lyric === 'gret.');
    assert.equal(gret.type, 'half');
    assert.equal(gret.dots, 1);
    const rest = gretMeasure.notes.find((note) => note.rest);
    assert.ok(rest, 'the rest in the gret. bar stays on the sheet');
    assert.equal(rest.type, 'quarter');
    const wholeRest = measures.find(
        (measure) =>
            measure.notes.length === 1 &&
            measure.notes[0].rest &&
            measure.notes[0].wholeMeasure,
    );
    assert.ok(
        wholeRest,
        'the empty bar after gret. stays a whole-measure rest',
    );
    assert.match(sheet.source, /lead sheet/);
});

test('opening lyrics of the MusicXML scores are on the sheet', () => {
    const itHad = buildSheet(
        catalog.find((song) => song.id === 'it-had-to-be-you'),
    );
    const sweet = buildSheet(
        catalog.find((song) => song.id === 'sweet-lorraine'),
    );
    const lyrics = (sheet) =>
        sheet.systems.flatMap((system) =>
            system.measures.flatMap((measure) =>
                measure.notes.map((note) => note.lyric),
            ),
        );
    assert.ok(lyrics(itHad).includes('It'));
    assert.ok(lyrics(sweet).includes("I've"));
    assert.equal(itHad.fifths, 1);
    assert.equal(sweet.fifths, 1);
});

test('As Time Goes By refrain keeps Eb spelling, rests, and both endings', () => {
    const song = catalog.find((item) => item.id === 'as-time-goes-by');
    assert.ok(song, 'As Time Goes By is in the bundled catalog');
    const sheet = buildSheet(song);
    assert.equal(sheet.fifths, -3);
    assert.equal(sheet.clef, 'treble');
    assert.equal(sheet.timeSignature, '4/4');
    assert.match(sheet.source, /refrain/);
    const measures = sheet.systems.flatMap((system) => system.measures);
    assert.equal(measures[0].notes[0].pitch, 'G4');
    assert.equal(measures[0].notes[0].lyric, 'You');
    const must = measures
        .flatMap((measure) => measure.notes)
        .find((note) => note.lyric === 'must');
    assert.equal(must.pitch, 'Ab4');
    assert.equal(must.accidental, '');
    assert.equal(measures[0].notes[0].type, 'eighth');
    const lyrics = measures.flatMap((measure) =>
        measure.notes.map((note) => note.lyric),
    );
    assert.ok(lyrics.includes('must'));
    assert.ok(lyrics.includes('die!'));
    assert.ok(lyrics.includes('by.'));
    assert.equal(lyrics.filter((lyric) => lyric === 'A').length, 2);
    const held = measures.find((measure) => measure.bar === 8);
    assert.equal(held.notes[0].tieToNext, true);
    assert.equal(measures.find((measure) => measure.bar === 9).notes[0].pitch, 'G4');
    const heldEb = measures.find((measure) => measure.bar === 16);
    assert.equal(heldEb.notes[0].tieToNext, true);
    assert.equal(measures.find((measure) => measure.bar === 17).notes[0].pitch, 'Eb4');
    const guitar = catalog.find((item) => item.id === 'as-time-goes-by-guitar');
    assert.ok(guitar, 'the guitar refrain is in the bundled catalog');
    const guitarSheet = buildSheet(guitar);
    assert.equal(guitarSheet.fifths, -3);
    const guitarMust = guitarSheet.systems
        .flatMap((system) => system.measures)
        .flatMap((measure) => measure.notes)
        .find((note) => note.lyric === 'must');
    assert.equal(guitarMust.pitch, 'Ab3');
    const finalPhrase = measures
        .filter((measure) => measure.bar >= 31 && measure.bar <= 34)
        .flatMap((measure) =>
            measure.notes
                .filter((note) => note.lyric)
                .map((note) => [measure.bar, note.lyric, note.pitch]),
        );
    assert.deepEqual(finalPhrase, [
        [31, 'lov-', 'Bb4'],
        [31, 'ers,', 'Bb4'],
        [31, 'As', 'Eb5'],
        [32, 'time', 'Eb5'],
        [32, 'goes', 'F5'],
        [33, 'by.', 'Eb5'],
        [33, 'You', 'G4'],
        [34, 'by.', 'Eb5'],
    ]);
    const guitarPhrase = guitarSheet.systems
        .flatMap((system) => system.measures)
        .filter((measure) => measure.bar >= 31 && measure.bar <= 34)
        .flatMap((measure) =>
            measure.notes
                .filter((note) => ['As', 'time', 'goes', 'by.'].includes(note.lyric))
                .map((note) => [measure.bar, note.lyric, note.pitch]),
        );
    assert.deepEqual(guitarPhrase, [
        [31, 'As', 'Eb4'],
        [32, 'time', 'Eb4'],
        [32, 'goes', 'F4'],
        [33, 'by.', 'Eb4'],
        [34, 'by.', 'Eb4'],
    ]);
    const last = measures.at(-1);
    assert.equal(last.notes.length, 3);
    assert.deepEqual(
        last.notes.map((note) => [note.pitch, note.type, note.tieToNext]),
        [
            ['Eb5', 'half', true],
            ['Eb5', 'quarter', false],
            ['Eb5', 'eighth', false],
        ],
    );
    const rests = measures.flatMap((measure) =>
        measure.notes.filter((note) => note.rest),
    );
    assert.ok(rests.length >= 8, 'written rests stay on the refrain sheet');
    for (const system of sheet.systems) {
        for (const beam of system.beams) {
            if (beam.stemUp) continue;
            assert.ok(
                beam.beamY + 12 <= system.lyricY,
                `a downward beam at ${beam.beamY} meets the lyric line at ${system.lyricY}`,
            );
        }
    }
    for (const measure of measures) {
        const sung = measure.notes.filter((note) => note.lyric);
        for (let index = 1; index < sung.length; index += 1) {
            const previous = sung[index - 1];
            const current = sung[index];
            const need =
                Math.max(10, previous.lyric.length * 3.8 + 2) +
                Math.max(10, current.lyric.length * 3.8 + 2) +
                4;
            assert.ok(
                current.x - previous.x >= need,
                `bar ${measure.bar} lyrics ${previous.lyric} / ${current.lyric} overlap`,
            );
        }
    }
});
