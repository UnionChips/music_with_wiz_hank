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
    Object.values(sums).forEach((sum) => expect(sum).toBe(4));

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
});
