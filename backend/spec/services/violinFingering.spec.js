const { getSong, listSongs } = require('../../src/services/songCatalog');
const {
    fingerOnString,
    preferredFingering,
    semitonesAboveOpen,
} = require('../../src/services/violinFingering');

test('first position uses half-fingers for the in-between semitones', () => {
    expect(preferredFingering('A#4')).toEqual({ string: '1', finger: 0.5 });
    expect(preferredFingering('Bb4')).toEqual({ string: '1', finger: 0.5 });
    expect(preferredFingering('C#5')).toEqual({ string: '1', finger: 2.5 });
    expect(preferredFingering('Db5')).toEqual({ string: '1', finger: 2.5 });
    expect(preferredFingering('F#4')).toEqual({ string: '2', finger: 2.5 });
    expect(preferredFingering('Gb4')).toEqual({ string: '2', finger: 2.5 });
    expect(preferredFingering('F4')).toEqual({ string: '2', finger: 2 });
    expect(preferredFingering('Eb4')).toEqual({ string: '2', finger: 0.5 });
    expect(preferredFingering('G#4')).toEqual({ string: '2', finger: 3.5 });
    expect(preferredFingering('Ab4')).toEqual({ string: '2', finger: 3.5 });
    expect(preferredFingering('D#5')).toEqual({ string: '1', finger: 3.5 });
    expect(preferredFingering('Bb3')).toEqual({ string: '3', finger: 2 });
    expect(preferredFingering('A#3')).toEqual({ string: '3', finger: 2 });
    expect(preferredFingering('B3')).toEqual({ string: '3', finger: 2.5 });
    expect(fingerOnString('3', 'B3')).toBe(fingerOnString('2', 'F#4'));
    expect(fingerOnString('3', 'Bb3')).toBe(fingerOnString('2', 'F4'));
    expect(preferredFingering('C4')).toEqual({ string: '3', finger: 3 });
    expect(preferredFingering('C#4')).toEqual({ string: '3', finger: 3.5 });
    expect(preferredFingering('Db4')).toEqual({ string: '3', finger: 3.5 });
    expect(preferredFingering('F5')).toEqual({ string: '0', finger: 0.5 });
    expect(preferredFingering('F#5')).toEqual({ string: '0', finger: 1 });
    expect(preferredFingering('A#5')).toEqual({ string: '0', finger: 3.5 });
    expect(preferredFingering('B5')).toEqual({ string: '0', finger: 4 });
    expect(fingerOnString('1', 'E5')).toBe(4);
    expect(fingerOnString('2', 'A4')).toBe(4);
    expect(fingerOnString('2', 'C4')).toBeNull();
});

test('every viotin song matches the finger for its string and pitch', () => {
    const problems = [];

    for (const { id } of listSongs('viotin')) {
        const song = getSong(id);
        for (const note of song.notes) {
            if (!note.pitch || note.pitch === 'rest' || note.role === 'rest') {
                continue;
            }
            if (note.higher) {
                const semi = semitonesAboveOpen(note.higher.string, note.pitch);
                if (note.higher.reach && note.higher.reach !== semi) {
                    problems.push(
                        `${id} #${note.id} higher ${note.pitch} reach ${note.higher.reach}, expected ${semi}`,
                    );
                }
                if (note.higher.position !== 2 || note.higher.positionMark !== '2') {
                    problems.push(
                        `${id} #${note.id} higher ${note.pitch} is not Position 2`,
                    );
                }
            }
            const reach = Number(note.reach);
            if (Number.isFinite(reach) && reach > 7) {
                const aboveE = semitonesAboveOpen('0', note.pitch);
                if (String(note.string) !== '0' || reach !== aboveE) {
                    problems.push(
                        `${id} #${note.id} ${note.pitch} shift string ${note.string} reach ${note.reach}, open E + ${aboveE}`,
                    );
                }
                continue;
            }
            const expected = fingerOnString(note.string, note.pitch);
            if (expected == null) {
                problems.push(
                    `${id} #${note.id} ${note.pitch} cannot be played on string ${note.string} in first position`,
                );
                continue;
            }
            if (note.finger !== expected) {
                problems.push(
                    `${id} #${note.id} ${note.pitch} string ${note.string} finger ${note.finger}, expected ${expected}`,
                );
            }
        }
    }

    expect(problems).toEqual([]);
});
