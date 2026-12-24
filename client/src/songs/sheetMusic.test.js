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
    const myGirl = catalog.find((song) => song.id === 'my-girl');
    const four = catalog.find((song) => song.id === 'four');
    assert.match(myGirl.description, /DRAFT/);
    assert.ok(myGirl.techniques.includes('draft'));
    assert.match(sheetSource(myGirl), /draft/);
    assert.match(sheetSource(four), /draft/);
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
