const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('../../src/services/musicxml');
const {
    getSong,
    findSong,
    listSongs,
} = require('../../src/services/songCatalog');

const SCORE = path.join(__dirname, '../../../songs/it-had-to-be-you.musicxml');

test('It Had to Be You matches the measured 1924 voice staff', () => {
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
    });
    // Printed ink, not padded. These five bars do not fill 4 quarters.
    expect(sums[3]).toBe(3.5);
    expect(sums[6]).toBe(3);
    expect(sums[7]).toBe(3);
    expect(sums[13]).toBe(2.5);
    expect(sums[14]).toBe(2);
    Object.entries(sums).forEach(([bar, sum]) => {
        if (!['3', '6', '7', '13', '14'].includes(bar)) {
            expect(sum).toBe(4);
        }
    });

    expect(
        song.notes
            .filter((note) => note.bar === 1)
            .map((note) => [note.pitch, note.lyric]),
    ).toEqual([
        ['D4', 'It'],
        ['E4', 'had'],
        ['D4', 'to'],
        ['E4', 'be'],
        ['F#4', 'you'],
    ]);

    const fSharp = song.notes.find(
        (note) => note.pitch === 'F#4' && note.lyric === 'you',
    );
    expect(fSharp).toMatchObject({ string: '2', finger: 2.5, bar: 1 });
    expect(song.tutorial.hankNotes.practiceTempo).toBe(28);
    expect(song.tutorial.hankNotes.why).toMatch(/wan-/);
    expect(Math.max(...song.notes.map((note) => note.bar))).toBe(32);
    expect(
        song.notes.filter((note) => note.bar === 5).map((note) => note.lyric),
    ).toEqual(['I', 'wan-', "-der'd", 'a-', '-round']);
    expect(
        song.notes.filter((note) => note.bar === 32).map((note) => note.pitch),
    ).toEqual(['G4']);

    const of = (bar) =>
        song.notes
            .filter((note) => note.bar === bar)
            .map((note) => [note.pitch, note.lyric]);

    expect(of(2)).toEqual([['F#4', '']]);
    expect(of(3)).toEqual([
        ['F#4', 'It'],
        ['F#4', 'had'],
        ['G4', 'to'],
        ['F#4', 'be'],
        ['G4', 'you'],
    ]);
    expect(of(6)).toEqual([
        ['G4', 'And'],
        ['F#4', 'fin-'],
        ['G4', '-al-'],
        ['A4', '-ly'],
        ['B4', 'found'],
    ]);
    expect(of(13)).toEqual([
        ['G4', 'And'],
        ['G4', 'e-'],
        ['F#4', '-ven'],
        ['G4', 'be'],
        ['A4', 'glad'],
    ]);
    expect(of(14)[0]).toEqual(['G4', 'Just']);
    expect(of(19).at(-1)).toEqual(['G#4', 'mean']);
    expect(of(21).at(-1)).toEqual(['B4', 'cross']);
    expect(of(31).map((pair) => pair[1])).toEqual(['Had', 'to', 'be', 'you']);

    const mean = song.notes.find((note) => note.lyric === 'mean');
    expect(mean).toMatchObject({ pitch: 'G#4', string: '2', finger: 3.5 });
});
