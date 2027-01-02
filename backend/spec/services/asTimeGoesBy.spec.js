const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('../../src/services/musicxml');
const { preferredFingering } = require('../../src/services/violinFingering');
const {
    getSong,
    findSong,
    listSongs,
} = require('../../src/services/songCatalog');

const SCORE = path.join(__dirname, '../../../songs/as-time-goes-by.musicxml');

test('As Time Goes By refrain matches the 1931 MusicXML', () => {
    const song = getSong('as-time-goes-by');
    const score = parseMusicXml(fs.readFileSync(SCORE, 'utf8'));

    expect(song).toBeTruthy();
    expect(song.instrument).toBe('viotin');
    expect(song.key).toBe('Eb major');
    expect(song.timeSignature).toBe('4/4');
    expect(song.defaultTempo).toBe(40);
    expect(song.lesson.slowTempo).toBe(28);
    expect(song.lesson.balladTempo).toBe(40);
    expect(song.composer).toMatch(/Hupfeld/);
    expect(song.title).toBe('As Time Goes By');
    expect(song.description).toMatch(/Refrain/);
    expect(song.tutorial.license).toMatch(/1931/);
    expect(findSong('As Time Goes By', 'viotin').id).toBe(song.id);
    expect(listSongs('viotin').some((item) => item.id === song.id)).toBe(true);
    expect(song.notes.some((note) => note.chord)).toBe(false);
    expect(song.notes).toHaveLength(score.events.length);
    expect(song.notes).toHaveLength(149);

    const sums = {};
    score.events.forEach((event, index) => {
        const note = song.notes[index];
        expect(note.pitch).toBe(event.pitch);
        expect(note.lyric || '').toBe(event.lyric || '');
        expect(note.bar).toBe(event.bar);
        expect(Math.abs(note.duration - event.quarters * 833)).toBeLessThanOrEqual(
            1,
        );
        expect(Boolean(note.tieToNext)).toBe(Boolean(event.tieStart));
        sums[event.bar] = (sums[event.bar] || 0) + event.quarters;
        if (note.pitch !== 'rest') {
            expect(note.role).toBe('melody');
            expect(preferredFingering(note.pitch)).toEqual({
                string: note.string,
                finger: note.finger,
            });
        } else {
            expect(note.role).toBe('rest');
        }
    });

    const short = { 1: 0.5, 34: 3.5 };
    Object.entries(sums).forEach(([bar, sum]) => {
        expect(sum).toBe(short[bar] == null ? 4 : short[bar]);
    });
    expect(Math.max(...song.notes.map((note) => note.bar))).toBe(34);

    const of = (bar) =>
        song.notes
            .filter((note) => note.bar === bar)
            .map((note) => [note.pitch, note.lyric]);

    expect(of(1)).toEqual([['G4', 'You']]);
    expect(of(2)).toEqual([
        ['Ab4', 'must'],
        ['G4', 're-'],
        ['F4', 'mem-'],
        ['Eb4', 'ber'],
        ['F4', 'this,'],
        ['G4', 'a'],
    ]);
    expect(
        score.events
            .filter((event) => event.bar === 2)
            .map((event) => event.quarters),
    ).toEqual([0.75, 0.25, 0.75, 0.25, 1.5, 0.5]);

    expect(of(7)).toEqual([
        ['Bb4', 'ply,'],
        ['Bb4', 'As'],
        ['G4', 'time'],
        ['Ab4', 'goes'],
    ]);
    expect(of(8)).toEqual([['G4', 'by.']]);
    expect(of(15)).toEqual([
        ['Bb4', 'brings,'],
        ['Bb4', 'As'],
        ['G4', 'time'],
        ['Ab4', 'goes'],
    ]);
    expect(of(16)).toEqual([['Eb4', 'by.']]);
    expect(of(9)).toEqual([
        ['G4', ''],
        ['rest', ''],
        ['rest', ''],
        ['G4', 'And'],
    ]);
    expect(of(11).map((item) => item[1])).toEqual([
        'still',
        'say,',
        '"I',
        'love',
        'you,"',
        'On',
    ]);
    expect(of(14)[0]).toEqual(['G5', 'mat-']);
    expect(of(19)).toEqual([
        ['C5', 'nev-'],
        ['Db5', 'er'],
        ['C5', 'out'],
        ['B4', 'of'],
        ['C5', 'date,'],
    ]);
    expect(of(21)).toEqual([
        ['C5', 'jeal-'],
        ['D5', 'ous-'],
        ['C5', 'y'],
        ['B4', 'and'],
        ['C5', 'hate;'],
    ]);
    expect(of(26)).toEqual([
        ['Ab4', 'still'],
        ['G4', 'the'],
        ['F4', 'same'],
        ['Eb4', 'old'],
        ['F4', 'sto-'],
        ['F4', 'ry,'],
        ['G4', 'a'],
    ]);
    expect(
        score.events
            .filter((event) => event.bar === 26)
            .map((event) => event.quarters),
    ).toEqual([0.75, 0.25, 0.75, 0.25, 0.5, 1, 0.5]);
    expect(of(31)).toEqual([
        ['Bb4', 'lov-'],
        ['Bb4', 'ers,'],
        ['Eb5', 'As'],
    ]);
    expect(
        score.events
            .filter((event) => event.bar === 31)
            .map((event) => event.quarters),
    ).toEqual([1, 2, 1]);
    expect(of(32)).toEqual([
        ['Eb5', 'time'],
        ['F5', 'goes'],
    ]);
    expect(
        score.events
            .filter((event) => event.bar === 32)
            .map((event) => event.quarters),
    ).toEqual([2, 2]);
    const finalAs = song.notes.find(
        (note) => note.bar === 31 && note.lyric === 'As',
    );
    expect(finalAs).toMatchObject({
        pitch: 'Eb5',
        string: '1',
        finger: 3.5,
    });
    const finalGoes = song.notes.find(
        (note) => note.bar === 32 && note.lyric === 'goes',
    );
    expect(finalGoes).toMatchObject({
        pitch: 'F5',
        string: '0',
        finger: 0.5,
    });
    expect(of(33)).toEqual([
        ['Eb5', 'by.'],
        ['rest', ''],
        ['G4', 'You'],
    ]);
    expect(of(34)).toEqual([
        ['Eb5', 'by.'],
        ['Eb5', ''],
        ['Eb5', ''],
    ]);
    expect(
        score.events
            .filter((event) => event.bar === 34)
            .map((event) => event.quarters),
    ).toEqual([2, 1, 0.5]);

    const tied = song.notes.filter((note) => note.tieToNext);
    expect(tied.map((note) => [note.bar, note.pitch])).toEqual([
        [8, 'G4'],
        [16, 'Eb4'],
        [18, 'C5'],
        [20, 'C5'],
        [22, 'Eb5'],
        [34, 'Eb5'],
    ]);

    const db = song.notes.find((note) => note.pitch === 'Db5');
    expect(db).toMatchObject({ string: '1', finger: 2.5, lyric: 'er' });
    const eb4 = song.notes.find((note) => note.pitch === 'Eb4');
    expect(eb4).toMatchObject({ string: '2', finger: 0.5 });
    const ab4 = song.notes.find((note) => note.pitch === 'Ab4');
    expect(ab4).toMatchObject({ string: '2', finger: 3.5, lyric: 'must' });
    expect(song.notes.some((note) => note.pitch === 'A4')).toBe(false);
    expect(song.publicDomain).toMatch(/Jan 1, 2027/);
    expect(song.publicDomain).toMatch(/Hupfeld/);
    const g5 = song.notes.find((note) => note.pitch === 'G5');
    expect(g5).toMatchObject({ string: '0', finger: 2 });

    expect(song.sections.map((section) => section.bars)).toEqual([
        [1, 9],
        [10, 17],
        [18, 25],
        [26, 34],
    ]);
    expect(song.tutorial.hankNotes.startNote).toBe(
        song.notes.find((note) => note.bar === 18).id,
    );
    expect(song.tutorial.hankNotes.endNote).toBe(
        song.notes.filter((note) => note.bar === 21).at(-1).id,
    );
    expect(song.tutorial.hankNotes.practiceTempo).toBe(28);
    expect(song.tutorial.hankNotes.why).toMatch(/Db/);
    expect(song.notes[0].startTime).toBe(1200);
    expect(song.notes.at(-1).bar).toBe(34);
});
