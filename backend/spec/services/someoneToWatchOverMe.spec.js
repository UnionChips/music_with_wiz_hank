const {
    getSong,
    findSong,
    listSongs,
} = require('../../src/services/songCatalog');

const OPEN_MIDI = { 3: 55, 2: 62, 1: 69, 0: 76 };
const PITCH_CLASS = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11,
    Bb: 10,
    Eb: 3,
    Ab: 8,
};

function midiOf(pitch) {
    const match = String(pitch).match(/^([A-G]b?)(\d)$/);
    if (!match) return null;
    const pitchClass = PITCH_CLASS[match[1]];
    if (pitchClass == null) return null;
    return (Number(match[2]) + 1) * 12 + pitchClass;
}

function chordsInBar(song, bar) {
    const chords = [];
    for (const note of song.notes) {
        if (note.bar !== bar || !note.chord) continue;
        if (chords[chords.length - 1] !== note.chord) chords.push(note.chord);
    }
    return chords;
}

test('Someone to Watch Over Me is the public-domain refrain in Eb', () => {
    const song = getSong('someone-to-watch-over-me');

    expect(song).toBeTruthy();
    expect(song.privateDemo).toBeUndefined();
    expect(song.instrument).toBe('viotin');
    expect(song.key).toBe('Eb major');
    expect(song.timeSignature).toBe('2/2');
    expect(song.defaultTempo).toBe(66);
    expect(song.composer).toMatch(/Gershwin/);
    expect(song.description).toMatch(/Public-domain/);
    expect(findSong('Someone to Watch Over Me', 'viotin').id).toBe(song.id);
    expect(findSong('watch over me', 'viotin').id).toBe(song.id);
    expect(listSongs('viotin').some((item) => item.id === song.id)).toBe(true);

    expect(song.notes.slice(0, 5).map((note) => [note.pitch, note.lyric])).toEqual([
        ['G4', "There's"],
        ['Bb4', 'a'],
        ['C5', 'some-'],
        ['Bb4', 'bod-'],
        ['G4', 'y'],
    ]);
    expect(Math.abs(song.notes[2].duration - 0.75 * 833)).toBeLessThan(2);

    expect(song.sections.map((section) => section.bars)).toEqual([
        [1, 8],
        [9, 16],
        [17, 24],
        [25, 32],
    ]);
    expect(chordsInBar(song, 1)).toEqual(['Eb']);
    expect(chordsInBar(song, 3)).toEqual(['Ab']);
    expect(chordsInBar(song, 4)).toEqual(['Bb7']);
    expect(chordsInBar(song, 17)).toEqual(['Ab']);
    expect(chordsInBar(song, 21)).toEqual(['D7']);
    expect(chordsInBar(song, 32)).toEqual(['Eb']);

    const beats = song.notes.reduce(
        (sum, note) => sum + note.duration / 833,
        0,
    );
    expect(beats).toBeCloseTo(64, 1);
    for (let i = 1; i < song.notes.length; i += 1) {
        const prev = song.notes[i - 1];
        const next = song.notes[i];
        expect(next.startTime).toBe(prev.startTime + prev.duration);
    }
    expect(song.notes.filter((note) => note.role === 'rest').length).toBeGreaterThan(
        0,
    );

    for (const note of song.notes.filter((item) => item.role !== 'rest')) {
        const midi = midiOf(note.pitch);
        const open = OPEN_MIDI[Number(note.string)];
        const semitone = midi - open;
        expect(midi).toBeGreaterThanOrEqual(55);
        expect(midi).toBeLessThanOrEqual(77);
        expect(semitone).toBeGreaterThanOrEqual(0);
        expect(semitone).toBeLessThanOrEqual(6);
        expect(note.finger).toBeGreaterThanOrEqual(0);
        expect(note.finger).toBeLessThanOrEqual(4);
        expect(note.duration).toBeGreaterThan(0);
    }

    const ebOnD = song.notes.filter((note) => note.pitch === 'Eb4');
    expect(ebOnD.length).toBeGreaterThan(0);
    expect(
        ebOnD.every((note) => note.string === '2' && note.finger === 0.5),
    ).toBe(true);
    const bbOnA = song.notes.filter((note) => note.pitch === 'Bb4');
    expect(
        bbOnA.every((note) => note.string === '1' && note.finger === 0.5),
    ).toBe(true);
    const highEb = song.notes.filter((note) => note.pitch === 'Eb5');
    expect(
        highEb.every((note) => note.string === '1' && note.finger === 3.5),
    ).toBe(true);
    const f5 = song.notes.filter((note) => note.pitch === 'F5');
    expect(f5.every((note) => note.string === '0' && note.finger === 0.5)).toBe(
        true,
    );
    const lowBb = song.notes.filter((note) => note.pitch === 'Bb3');
    expect(lowBb.length).toBeGreaterThan(0);
    expect(lowBb.every((note) => note.string === '3' && note.finger === 1.5)).toBe(
        true,
    );

    expect(song.lesson.slowTempo).toBe(48);
    expect(song.lesson.balladTempo).toBe(66);
    expect(song.lesson.steps.map((step) => step.id)).toEqual([
        'hook',
        'phrase',
        'refrain',
    ]);
    expect(song.lesson.steps[0]).toMatchObject({
        startNote: 1,
        tempo: 48,
    });
    expect(song.notes.find((note) => note.id === song.lesson.steps[0].endNote).lyric).toBe(
        'y',
    );
    expect(song.lesson.steps[1].tempo).toBe(56);
    expect(song.lesson.steps[2].tempo).toBe(66);
    expect(song.lesson.steps[2].endNote).toBe(
        song.notes[song.notes.length - 1].id,
    );
    const phraseEnd = song.notes.filter((note) => note.bar <= 8).at(-1);
    expect(song.lesson.steps[1].endNote).toBe(phraseEnd.id);

    const hope = song.notes.find(
        (note) => note.bar === 3 && note.lyric === 'I',
    );
    expect(hope).toMatchObject({
        pitch: 'Eb5',
        string: '1',
        finger: 3.5,
    });
    const know = song.notes.find(
        (note) => note.bar === 11 && note.lyric === 'I',
    );
    expect(know).toMatchObject({
        pitch: 'Eb5',
        string: '1',
        finger: 3.5,
    });
    const follow = song.notes.find((note) => note.lyric === 'Fol-');
    expect(follow).toMatchObject({
        bar: 27,
        pitch: 'Eb5',
        string: '1',
        finger: 3.5,
    });
    const he = song.notes.find((note) => note.lyric === 'he' && note.bar === 4);
    expect(he).toMatchObject({ pitch: 'Ab4', string: '2', finger: 3.5 });
    expect(he.duration).toBe(833);
    const firstMe = song.notes.find((note) => note.lyric === 'me.' && note.bar === 7);
    expect(firstMe).toMatchObject({ pitch: 'G4', string: '2', finger: 3 });
    const good = song.notes.find((note) => note.lyric === 'good');
    expect(good).toMatchObject({ pitch: 'Bb4', string: '1', finger: 0.5 });
    expect(Math.abs(good.duration - 1.5 * 833)).toBeLessThan(2);
    const to = song.notes.find((note) => note.lyric === 'To' && note.bar === good.bar);
    expect(to).toMatchObject({ pitch: 'C5' });
});
