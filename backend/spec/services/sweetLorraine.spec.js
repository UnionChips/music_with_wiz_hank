const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('../../src/services/musicxml');
const {
    getSong,
    findSong,
    listSongs,
} = require('../../src/services/songCatalog');

const SCORE = path.join(__dirname, '../../../songs/sweet-lorraine.musicxml');

function quartersOf(durationMs) {
    return Math.round((durationMs / 833) * 2) / 2;
}

test('Sweet Lorraine matches the MusicXML note for note', () => {
    const song = getSong('sweet-lorraine');
    const score = parseMusicXml(fs.readFileSync(SCORE, 'utf8'));

    expect(song).toBeTruthy();
    expect(song.instrument).toBe('viotin');
    expect(song.key).toBe('G major');
    expect(song.timeSignature).toBe('4/4');
    expect(song.defaultTempo).toBe(96);
    expect(song.composer).toMatch(/Burwell/);
    expect(song.composer).toMatch(/Parish/);
    expect(findSong('Sweet Lorraine', 'viotin').id).toBe(song.id);
    expect(listSongs('viotin').some((item) => item.id === song.id)).toBe(true);
    expect(song.notes.some((note) => note.chord)).toBe(false);
    expect(JSON.stringify(song)).not.toMatch(/[A-G][#b]?(m|maj|dim|aug)?7/);

    expect(song.notes).toHaveLength(score.events.length);
    expect(
        score.events.filter((event) => event.bar === 32).length,
    ).toBeGreaterThan(0);
    expect(Math.max(...song.notes.map((note) => note.bar))).toBe(32);

    const sums = {};
    score.events.forEach((event, index) => {
        const note = song.notes[index];
        expect(note.pitch).toBe(event.pitch);
        expect(note.lyric || '').toBe(event.lyric || '');
        expect(note.bar).toBe(event.bar);
        expect(quartersOf(note.duration)).toBe(event.quarters);
        if (event.pitch !== 'rest') {
            expect(note.role).toBe('melody');
            expect(note.string).toMatch(/^[0-3]$/);
        }
        sums[event.bar] = (sums[event.bar] || 0) + event.quarters;
    });
    expect(
        Object.keys(sums)
            .map(Number)
            .sort((a, b) => a - b),
    ).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
    Object.values(sums).forEach((sum) => expect(sum).toBe(4));

    const bar1 = song.notes.filter((note) => note.bar === 1);
    expect(bar1.map((note) => `${note.pitch}:${note.lyric}`)).toEqual([
        "B4:I've",
        'B4:just',
        'B4:found',
        'B4:joy',
    ]);
    const bar2 = song.notes.filter((note) => note.bar === 2);
    expect(bar2.map((note) => note.pitch)).toEqual([
        'A4',
        'B4',
        'C5',
        'D5',
        'B4',
        'A4',
    ]);

    const bar30 = song.notes.filter((note) => note.bar === 30);
    expect(bar30.map((note) => `${note.pitch}:${note.lyric}`)).toEqual([
        'E4:when',
        'E4:I',
        'F#4:mar-',
        'G4:-ry',
        'A4:sweet',
        'B4:Lor-',
    ]);

    const hank = song.tutorial.hankNotes;
    expect(hank.label).toMatch(/17/);
    expect(hank.practiceTempo).toBeLessThan(song.defaultTempo);
    expect(hank.why).toMatch(/eighth/i);
    expect(hank.why).toMatch(/bar 12/);
    expect(hank.why).toMatch(/Bar 5/);
    const hankNotes = song.notes.filter(
        (note) => note.id >= hank.startNote && note.id <= hank.endNote,
    );
    expect(hankNotes[0].bar).toBe(17);
    expect(hankNotes.at(-1).bar).toBe(18);
    expect(song.sections.map((section) => section.bars)).toEqual([
        [1, 8],
        [9, 16],
        [17, 24],
        [25, 32],
    ]);
});
