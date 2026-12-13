const { getSong, findSong, listSongs } = require('../../src/services/songCatalog');
const { FINGER } = require('../../src/services/theEntertainer');

const OPEN_MIDI = { 3: 55, 2: 62, 1: 69, 0: 76 };
const PITCH_CLASS = {
    C: 0,
    'C#': 1,
    D: 2,
    'D#': 3,
    E: 4,
    F: 5,
    'F#': 6,
    G: 7,
    'G#': 8,
    A: 9,
    'A#': 10,
    B: 11,
};

function midiOf(pitch) {
    const match = String(pitch).match(/^([A-G]#?)(\d)$/);
    if (!match) return null;
    return (Number(match[2]) + 1) * 12 + PITCH_CLASS[match[1]];
}

test('The Entertainer is a public-domain second-position rag in C', () => {
    const song = getSong('the-entertainer');

    expect(song).toBeTruthy();
    expect(song.privateDemo).toBeUndefined();
    expect(song.key).toBe('C major');
    expect(song.timeSignature).toBe('2/4');
    expect(song.defaultTempo).toBe(84);
    expect(song.lesson.slowTempo).toBe(56);
    expect(song.lesson.balladTempo).toBe(84);
    expect(song.lesson.fullTempoLabel).toBe('Ragtime tempo');
    expect(song.description).toMatch(/Not fast/);
    expect(song.description).toMatch(/second position/);
    expect(findSong('The Entertainer', 'viotin').id).toBe(song.id);
    expect(listSongs('viotin').some((item) => item.id === song.id)).toBe(true);

    expect(song.notes.slice(0, 8).map((note) => note.pitch)).toEqual([
        'E5',
        'C5',
        'D5',
        'E5',
        'C5',
        'A4',
        'B4',
        'C5',
    ]);
    expect(song.sections.map((section) => section.id)).toEqual([
        'intro',
        'a',
        'a-repeat',
        'b',
    ]);
    expect(song.lesson.steps.map((step) => step.tempo)).toEqual([56, 72, 84]);

    const melody = song.notes.filter((note) => note.role !== 'rest');
    for (const note of melody) {
        const midi = midiOf(note.pitch);
        const semitone = midi - OPEN_MIDI[Number(note.string)];
        expect(note.position).toBe(2);
        expect(note.finger).not.toBe(0);
        expect(FINGER[note.pitch]).toEqual([note.string, note.finger]);
        expect(semitone).toBeGreaterThanOrEqual(3);
        expect(semitone).toBeLessThanOrEqual(9);
        expect(midi).toBeGreaterThanOrEqual(59);
        expect(midi).toBeLessThanOrEqual(76);
    }

    const aOnD = melody.filter((note) => note.pitch === 'A4');
    expect(aOnD.length).toBeGreaterThan(0);
    expect(aOnD.every((note) => note.string === '2' && note.finger === 3)).toBe(
        true,
    );
    const highE = melody.filter((note) => note.pitch === 'E5');
    expect(highE.every((note) => note.string === '1' && note.finger === 3)).toBe(
        true,
    );
    const dSharp = melody.find((note) => note.pitch === 'D#5');
    expect(dSharp).toMatchObject({ string: '1', finger: 2.5, bar: 4 });
});
