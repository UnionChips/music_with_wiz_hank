const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('../../src/services/musicxml');
const { preferredFingering } = require('../../src/services/violinFingering');
const {
    getSong,
    findSong,
    listSongs,
} = require('../../src/services/songCatalog');

const SCORE = path.join(__dirname, '../../../songs/it-had-to-be-you.musicxml');

test('It Had to Be You matches the Vln 1 staff', () => {
    const song = getSong('it-had-to-be-you');
    const score = parseMusicXml(fs.readFileSync(SCORE, 'utf8'));

    expect(song).toBeTruthy();
    expect(song.instrument).toBe('viotin');
    expect(song.key).toBe('G major');
    expect(song.timeSignature).toBe('4/4');
    expect(song.defaultTempo).toBe(40);
    expect(song.lesson.slowTempo).toBe(28);
    expect(song.lesson.balladTempo).toBe(40);
    expect(song.composer).toMatch(/Jones/);
    expect(song.composer).toMatch(/Kahn/);
    expect(findSong('It Had to Be You', 'viotin').id).toBe(song.id);
    expect(listSongs('viotin').some((item) => item.id === song.id)).toBe(true);
    expect(song.notes.some((note) => note.chord)).toBe(false);
    expect(song.notes).toHaveLength(score.events.length);

    const sums = {};
    score.events.forEach((event, index) => {
        const note = song.notes[index];
        expect(note.pitch).toBe(event.pitch);
        expect(note.lyric).toBe(event.lyric);
        expect(note.bar).toBe(event.bar);
        sums[event.bar] = (sums[event.bar] || 0) + event.quarters;
        if (note.pitch !== 'rest') {
            expect(preferredFingering(note.pitch)).toEqual({
                string: note.string,
                finger: note.finger,
            });
        }
    });

    // The pickup is 3 quarters. Bar 33 is the printed 3/4 bar.
    const short = { 1: 3, 33: 3 };
    Object.entries(sums).forEach(([bar, sum]) => {
        expect(sum).toBe(short[bar] == null ? 4 : short[bar]);
    });

    const of = (bar) =>
        song.notes
            .filter((note) => note.bar === bar)
            .map((note) => [note.pitch, note.lyric]);

    expect(of(1)).toEqual([
        ['D4', 'It'],
        ['E4', 'Had'],
        ['D4', 'To'],
        ['E4', 'Be'],
    ]);
    expect(
        score.events
            .filter((event) => event.bar === 1)
            .map((event) => event.quarters),
    ).toEqual([1, 0.75, 0.25, 1]);

    expect(of(2)).toEqual([['F#4', 'You']]);
    expect(of(3)).toEqual([
        ['F#4', ''],
        ['F#4', 'It'],
        ['G4', 'Had'],
        ['F#4', 'to'],
        ['G4', 'Be'],
    ]);
    expect(
        score.events
            .filter((event) => event.bar === 3)
            .map((event) => event.quarters),
    ).toEqual([1, 1, 0.75, 0.25, 1]);

    expect(of(6)).toEqual([
        ['B4', '-round'],
        ['G4', 'and'],
        ['A4', 'fin-'],
        ['F#4', '-al-'],
        ['A4', '-ly'],
    ]);
    expect(of(7)).toEqual([
        ['B4', 'found'],
        ['G4', 'the'],
        ['A4', 'some-'],
        ['F#4', '-bod-'],
        ['A4', '-y'],
    ]);
    expect(of(13)).toEqual([
        ['G4', ''],
        ['G4', 'And'],
        ['G4', 'e-'],
        ['F#4', '-ven'],
        ['G4', 'be'],
    ]);
    expect(of(14)).toEqual([
        ['G4', 'glad'],
        ['G4', 'just'],
        ['F#4', 'to'],
        ['G4', 'be'],
    ]);
    expect(of(20)).toEqual([['G#4', 'mean']]);
    expect(of(22).at(-1)).toEqual(['A4', 'be']);
    expect(of(22)[0]).toEqual(['B4', 'cross']);
    // Printed bars 27–31. Our bar number is the printed number plus 1.
    expect(of(28)).toEqual([
        ['D5', 'faults'],
        ['A4', 'I'],
        ['B4', 'love'],
        ['A4', 'you'],
    ]);
    expect(of(29)).toEqual([
        ['G4', 'still'],
        ['F#4', 'It'],
        ['E4', 'Had'],
        ['D4', 'To'],
        ['E4', 'Be'],
    ]);
    expect(of(30)).toEqual([
        ['F#4', 'You'],
        ['E4', 'won-'],
        ['D4', '-der'],
        ['E4', 'ful'],
    ]);
    expect(of(31)).toEqual([
        ['F#4', 'you'],
        ['B4', 'had'],
        ['D5', 'to'],
        ['B4', 'be'],
    ]);
    expect(of(32)[0]).toEqual(['A4', 'you']);
    expect(
        score.events
            .filter((event) => event.bar === 32)
            .map((event) => event.quarters),
    ).toEqual([3, 1]);
    expect(of(33)).toEqual([
        ['D4', 'Some'],
        ['E4', 'oth-'],
        ['D4', '-ers'],
        ['E4', "I've"],
    ]);
    expect(of(34)[0]).toEqual(['G4', 'you']);

    const you = song.notes.find(
        (note) => note.lyric === 'You' && note.bar === 2,
    );
    expect(you).toMatchObject({
        pitch: 'F#4',
        string: '2',
        finger: 2.5,
        bar: 2,
    });
    const mean = song.notes.find((note) => note.lyric === 'mean');
    expect(mean).toMatchObject({ pitch: 'G#4', string: '2', finger: 3.5 });
    const toNote = song.notes.find(
        (note) => note.pitch === 'D5' && note.lyric === 'to',
    );
    expect(toNote).toMatchObject({ string: '1', finger: 3, bar: 31 });

    expect(song.tutorial.hankNotes.practiceTempo).toBe(28);
    expect(song.tutorial.hankNotes.why).toMatch(/G#/);
    expect(Math.max(...song.notes.map((note) => note.bar))).toBe(34);
});
