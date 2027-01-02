const { getSong, findSong, listSongs } = require('../../src/services/songCatalog');
const { midiOf, OPEN_MIDI } = require('../../src/services/gnossienneGuitar');

test('As Time Goes By guitar is the corrected refrain one octave down', () => {
    const violin = getSong('as-time-goes-by');
    const guitar = getSong('as-time-goes-by-guitar');

    expect(guitar).toBeTruthy();
    expect(guitar.instrument).toBe('guitar');
    expect(guitar.key).toBe('Eb major');
    expect(guitar.defaultTempo).toBe(40);
    expect(guitar.lesson.slowTempo).toBe(28);
    expect(guitar.lesson.balladTempo).toBe(40);
    expect(guitar.publicDomain).toMatch(/Jan 1, 2027/);
    expect(guitar.notes).toHaveLength(violin.notes.length);
    expect(findSong('As Time Goes By Guitar', 'guitar').id).toBe(guitar.id);
    expect(listSongs('guitar').some((song) => song.id === guitar.id)).toBe(
        true,
    );
    expect(findSong('As Time Goes By', 'viotin').id).toBe(violin.id);

    const frets = [];
    violin.notes.forEach((note, index) => {
        const played = guitar.notes[index];
        expect(played.lyric || '').toBe(note.lyric || '');
        expect(played.bar).toBe(note.bar);
        expect(played.startTime).toBe(note.startTime);
        expect(played.duration).toBe(note.duration);
        if (note.pitch === 'rest') {
            expect(played.pitch).toBe('rest');
            return;
        }
        const letter = note.pitch.replace(/\d$/, '');
        const octave = Number(note.pitch.slice(-1)) - 1;
        expect(played.pitch).toBe(`${letter}${octave}`);
        expect(played.writtenPitch).toBe(note.pitch);
        expect(played.octaveShift).toBe(-1);
        expect(played.fret).toBeGreaterThanOrEqual(0);
        expect(played.fret).toBeLessThanOrEqual(4);
        expect(played.finger).toBe(played.fret);
        expect(midiOf(played.pitch)).toBe(
            OPEN_MIDI[played.string] + played.fret,
        );
        expect(midiOf(note.pitch) - midiOf(played.pitch)).toBe(12);
        frets.push(played.fret);
    });

    expect(Math.min(...frets)).toBe(0);
    expect(Math.max(...frets)).toBe(4);
    expect(guitar.guitarRange.lowest).toBe('Eb3');
    expect(guitar.guitarRange.highest).toBe('G4');
    expect(guitar.notes.find((note) => note.lyric === 'must')).toMatchObject({
        pitch: 'Ab3',
        writtenPitch: 'Ab4',
        string: 3,
        fret: 1,
    });
    expect(guitar.notes.some((note) => note.pitch === 'A3')).toBe(false);

    const phrase = guitar.notes.filter(
        (note) =>
            (note.bar === 31 && note.lyric === 'As') ||
            (note.bar === 32 && (note.lyric === 'time' || note.lyric === 'goes')) ||
            (note.bar >= 33 && note.lyric === 'by.'),
    );
    expect(phrase.map((note) => [note.bar, note.lyric, note.pitch])).toEqual([
        [31, 'As', 'Eb4'],
        [32, 'time', 'Eb4'],
        [32, 'goes', 'F4'],
        [33, 'by.', 'Eb4'],
        [34, 'by.', 'Eb4'],
    ]);
    for (const note of phrase) {
        expect(note.fret).toBeGreaterThanOrEqual(0);
        expect(note.fret).toBeLessThanOrEqual(4);
        expect(note.octaveShift).toBe(-1);
    }
});
