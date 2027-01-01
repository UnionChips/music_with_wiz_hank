const {
    getSong,
    findSong,
    listSongs,
} = require('../../src/services/songCatalog');
const { fingerFor, midiOf } = require('../../src/services/clairDeLune');

test('Clair de Lune is the 1905 top line in Db, 9/8', () => {
    const song = getSong('clair-de-lune');

    expect(song).toBeTruthy();
    expect(song.privateDemo).toBeUndefined();
    expect(song.instrument).toBe('viotin');
    expect(song.key).toBe('Db major');
    expect(song.timeSignature).toBe('9/8');
    expect(song.defaultTempo).toBe(52);
    expect(song.composer).toMatch(/Debussy/);
    expect(song.description).toMatch(/1905/);
    expect(findSong('Clair de Lune', 'viotin').id).toBe(song.id);
    expect(listSongs('viotin').some((item) => item.id === song.id)).toBe(true);
    expect(song.notes.some((note) => note.chord)).toBe(false);
    expect(song.notes.some((note) => note.lyric2)).toBe(false);

    const sounding = song.notes.filter((note) => note.role !== 'rest');
    expect(sounding[0]).toMatchObject({
        pitch: 'F5',
        bar: 1,
        string: '0',
        finger: 0.5,
    });
    expect(sounding[1]).toMatchObject({
        pitch: 'Ab5',
        string: '0',
        finger: 2.5,
    });
    expect(sounding[2]).toMatchObject({
        pitch: 'F5',
        string: '0',
        finger: 0.5,
    });

    const bar27 = sounding
        .filter((note) => note.bar === 27)
        .map((note) => note.pitch);
    expect(bar27).toEqual(['Ab4', 'Cb5', 'Db5']);
    expect(sounding.find((note) => note.pitch === 'Cb5')).toMatchObject({
        string: '1',
        finger: 1,
    });

    const bar37 = sounding
        .filter((note) => note.bar === 37)
        .map((note) => note.pitch);
    expect(bar37).toEqual(['C#6', 'G#5', 'E6', 'C#6', 'G#6', 'E6']);
    expect(sounding.find((note) => note.pitch === 'C#7')).toMatchObject({
        bar: 39,
        string: '0',
        finger: 1,
        reach: 21,
    });
    expect(
        sounding.some((note) => note.pitch === 'C#8' || note.pitch === 'E7'),
    ).toBe(false);

    expect(song.sections.map((section) => section.bars)).toEqual([
        [1, 14],
        [27, 36],
        [37, 42],
        [43, 50],
        [51, 65],
        [66, 72],
    ]);
    expect(song.notes.some((note) => note.bar > 14 && note.bar < 27)).toBe(
        false,
    );
    expect(Math.max(...song.notes.map((note) => note.bar))).toBe(72);
    expect(
        sounding.filter((note) => note.bar === 42).map((note) => note.pitch),
    ).toEqual(['E5', 'D#5', 'C#5', 'B4', 'A4', 'G#4', 'F#4', 'E4']);
    expect(
        sounding.filter((note) => note.bar === 67).map((note) => note.pitch),
    ).toEqual(['Cb5', 'Db5']);
    expect(
        sounding.filter((note) => note.bar === 72).map((note) => note.pitch),
    ).toEqual(['Ab6']);
    expect(song.notes.at(-1)).toMatchObject({ bar: 72, role: 'rest' });
    expect(sounding.find((note) => note.pitch === 'Ab6')).toMatchObject({
        string: '0',
        finger: 1,
        reach: 16,
        beyond: true,
    });

    const hank = song.tutorial.hankNotes;
    expect(hank.label).toMatch(/bars 35/);
    expect(hank.practiceTempo).toBeLessThan(song.defaultTempo);
    expect(hank.why).toMatch(/shift/i);
    expect(hank.why).toMatch(/C#7/);
    expect(hank.why).toMatch(/forte/);
    const hankNotes = song.notes.filter(
        (note) => note.id >= hank.startNote && note.id <= hank.endNote,
    );
    expect(hankNotes[0].bar).toBe(35);
    expect(hankNotes.at(-1).bar).toBe(41);
    expect(hankNotes.some((note) => note.reach)).toBe(true);

    for (let i = 1; i < song.notes.length; i += 1) {
        const prev = song.notes[i - 1];
        expect(song.notes[i].startTime).toBe(prev.startTime + prev.duration);
    }

    for (const note of sounding) {
        const midi = midiOf(note.pitch);
        expect(midi).toBeGreaterThanOrEqual(55);
        expect(midi).toBeLessThanOrEqual(97);
        expect(fingerFor(note.pitch)).toMatchObject({
            string: note.string,
            finger: note.finger,
        });
        expect(note.duration).toBeGreaterThan(0);
    }

    expect(song.lesson.steps.map((step) => step.title)).toEqual([
        '1. Opening, slowly',
        '2. Opening theme (bars 1–14)',
        '3. Through the final bar (bars 1–14 and 27–72)',
    ]);
    expect(song.lesson.fullTempoLabel).toBe('Andante');
    expect(song.tutorial.sourceUrl).toMatch(/imslp\.org/);
    expect(song.tutorial.sourcePageUrl).toMatch(/1802\/12331/);

    expect(midiOf('Cb6')).toBe(83);
    expect(midiOf('Cb5')).toBe(71);
    const cb6 = sounding.find((note) => note.pitch === 'Cb6');
    expect(cb6).toMatchObject({
        string: '0',
        finger: 4,
        position: 1,
        positionMark: '1',
    });
    expect(cb6.higher).toMatchObject({
        string: '1',
        finger: 8,
        position: 2,
        positionMark: '2',
        reach: 14,
    });
    expect(sounding.find((note) => note.pitch === 'C#7').higher).toMatchObject({
        position: 2,
        positionMark: '2',
        beyond: true,
        reach: 21,
    });
    expect(
        sounding.find((note) => note.bar === 13 && note.pitch === 'Bb5').higher,
    ).toMatchObject({ position: 2, finger: 7.5, string: '1' });
});
