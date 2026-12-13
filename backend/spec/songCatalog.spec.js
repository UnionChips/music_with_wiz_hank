const { findSong, getSong, listSongs } = require('../src/services/songCatalog');

describe('public-domain song catalog entries', () => {
    test('Take Me Out is the 1908 chorus in C, with F# and C in place', () => {
        const song = getSong('take-me-out');

        expect(song.sections).toHaveLength(8);
        expect(song.key).toBe('C major');
        expect(song.timeSignature).toBe('3/4');
        expect(song.notes.slice(0, 7).map(({ pitch, lyric }) => [pitch, lyric])).toEqual([
            ['C4', 'Take'],
            ['E4', 'me'],
            ['G4', 'out'],
            ['A4', 'to'],
            ['G4', 'the'],
            ['E4', 'ball'],
            ['G4', 'game'],
        ]);
        expect(song.notes.some((note) => note.pitch === 'C5' && note.lyric === 'me')).toBe(false);
        const some = song.notes.find((note) => note.lyric === 'some');
        expect(some).toMatchObject({ pitch: 'F#4', string: '2', finger: 2.5 });
        const strikes = song.notes.find((note) => note.lyric === 'strikes,');
        expect(strikes).toMatchObject({ pitch: 'G4' });
        const three = song.notes.find((note) => note.lyric === 'three');
        expect(three).toMatchObject({ pitch: 'F#4', string: '2', finger: 2.5 });
        const its = song.notes.find((note) => note.lyric === "it's" && note.bar < 26);
        expect(its.pitch).not.toBe('C4');
        const one = song.notes.find((note) => note.lyric === 'one,');
        expect(one).toMatchObject({ pitch: 'E4' });
        const back = song.notes.find((note) => note.lyric === 'back');
        expect(back).toMatchObject({ pitch: 'C4', string: '3', finger: 3 });
        const game = song.notes.filter((note) => note.lyric === 'game');
        expect(game[game.length - 1]).toMatchObject({ pitch: 'C4' });
        const dStringFNotes = song.notes.filter(
            (note) => note.pitch === 'F4' && note.string === '2',
        );
        expect(dStringFNotes.length).toBeGreaterThan(0);
        expect(dStringFNotes.every((note) => note.finger === 1.5)).toBe(true);
        const bars = new Set(song.notes.map((note) => note.bar));
        expect(bars.size).toBe(32);
    });

    test('Passacaglia includes its full theme, variations, reprise, and cadence', () => {
        const song = getSong('passacaglia');

        expect(song.notes).toHaveLength(154);
        expect(song.notes.slice(0, 8).map(({ pitch }) => pitch)).toEqual([
            'G3',
            'F4',
            'Eb4',
            'D4',
            'C4',
            'Bb3',
            'A3',
            'D4',
        ]);
        expect(
            song.sections.map(({ startNote }) => startNote),
        ).toEqual([1, 9, 17, 33, 49, 71, 103, 111, 143, 151]);
        expect(
            song.sections.map(({ startTime }) => startTime),
        ).toEqual([
            1200,
            7864,
            14528,
            21192,
            27856,
            38685,
            52013,
            65341,
            78669,
            85333,
        ]);

        const dStringFNotes = song.notes.filter(
            (note) => note.pitch === 'F4' && note.string === '2',
        );
        expect(dStringFNotes.length).toBeGreaterThan(0);
        expect(
            dStringFNotes.every((note) => note.finger === 1.5),
        ).toBe(true);
    });

    test.each([
        ['happy-birthday', 'Happy Birthday', 25],
        ['star-spangled-banner', 'National Anthem', 56],
    ])(
        '%s is available as a playable violin song',
        (id, request, noteCount) => {
            const song = getSong(id);

            expect(song).toBeDefined();
            expect(song.instrument).toBe('viotin');
            expect(song.notes).toHaveLength(noteCount);
            expect(
                song.notes.every(
                    (note) => note.pitch && note.string !== undefined,
                ),
            ).toBe(true);
            expect(findSong(request, 'viotin').id).toBe(id);
            expect(listSongs('viotin').some((item) => item.id === id)).toBe(
                true,
            );
            if (id === 'star-spangled-banner') {
                expect(findSong('The National Anthem', 'viotin').id).toBe(id);
                expect(findSong('Star Spangled Banner', 'viotin').id).toBe(id);
            }
        },
    );

    test('Gnossienne No. 3 includes the complete melody and preserves its opening', () => {
        const song = getSong('gnossienne-no-3-opening');

        expect(song).toBeDefined();
        expect(song.title).toContain('Full Piece');
        expect(song.tutorial.attribution).toContain('Frédéric Duperray');
        expect(song.tutorial.license).toBe('CC BY-SA 4.0');
        expect(song.tutorial.changes).toContain('Complete melody');
        expect(song.notes).toHaveLength(221);
        expect(song.notes.map(({ pitch }) => pitch).slice(0, 14)).toEqual([
            'A5',
            'A5',
            'D#5',
            'D#5',
            'F#5',
            'F#5',
            'E5',
            'E5',
            'D#5',
            'D#5',
            'C5',
            'C5',
            'B4',
            'B4',
        ]);
        expect(
            song.notes
                .slice(0, 14)
                .map(({ string, finger }) => [string, finger]),
        ).toEqual([
            ['0', 3],
            ['0', 3],
            ['1', 3.5],
            ['1', 3.5],
            ['0', 1.5],
            ['0', 1.5],
            ['0', 0],
            ['0', 0],
            ['1', 3.5],
            ['1', 3.5],
            ['1', 2],
            ['1', 2],
            ['1', 1],
            ['1', 1],
        ]);
        for (const [pitch, string, finger] of [
            ['D#5', '1', 3.5],
            ['C#5', '1', 2.5],
            ['G#4', '2', 3.5],
            ['A#4', '1', 0.5],
            ['Ab4', '2', 3.5],
            ['F#4', '2', 2.5],
        ]) {
            const matchingNotes = song.notes.filter(
                (note) => note.pitch === pitch,
            );
            expect(matchingNotes.length).toBeGreaterThan(0);
            expect(
                matchingNotes.every(
                    (note) =>
                        note.string === string && note.finger === finger,
                ),
            ).toBe(true);
        }
        expect(song.notes.filter((note) => note.pitch === 'A#4')).toHaveLength(
            18,
        );
        expect(song.notes.filter((note) => note.pitch === 'Ab4')).toHaveLength(
            5,
        );
        expect(
            song.notes
                .filter((note) => note.pitch === 'F#5')
                .every((note) => note.string === '0' && note.finger === 1),
        ).toBe(true);
        expect(song.notes[6].startTime - song.notes[5].startTime).toBe(2082);
        expect(song.notes[13].duration).toBe(1250);
        expect(
            song.sections.map(
                ({ startTime }) => (startTime - 1200) / 833,
            ),
        ).toEqual([0, 36, 60, 92, 136, 152, 180]);
        const graceNotes = song.notes.filter((note) => note.isGraceNote);
        expect(graceNotes.map(({ pitch }) => pitch)).toEqual([
            'B4',
            'B4',
            'F#4',
            'F#4',
            'C5',
            'B4',
        ]);
        expect(graceNotes.map(({ startTime }) => startTime)).toEqual([
            24316,
            30980,
            74296,
            114280,
            120944,
            134272,
        ]);
        expect(graceNotes.every(({ duration }) => duration === 208)).toBe(true);
        graceNotes.forEach((graceNote) => {
            const principalNote = song.notes.find(
                ({ id }) => id === graceNote.id + 1,
            );
            expect(principalNote.startTime - graceNote.startTime).toBe(
                graceNote.duration,
            );
        });
        expect(
            song.notes.find(({ startTime }) => startTime === 79086),
        ).toMatchObject({
            pitch: 'A#4',
            string: '1',
            finger: 0.5,
        });
        expect(
            song.notes.every(
                ({ pitch, string, finger, duration }) =>
                    pitch &&
                    string !== undefined &&
                    finger !== undefined &&
                    duration > 0,
            ),
        ).toBe(true);
        expect(findSong('Gnossienne No. 3', 'viotin').id).toBe(song.id);
        expect(
            listSongs('viotin').find(({ id }) => id === song.id).noteCount,
        ).toBe(221);
    });

    test('catalog songs use the correct half-finger positions', () => {
        const song = getSong('passacaglia');
        const banner = getSong('star-spangled-banner');
        const ebNotes = song.notes.filter((note) => note.pitch === 'Eb4');
        const gStringBbNotes = song.notes.filter(
            (note) => note.pitch === 'Bb3',
        );
        const aStringBbNotes = banner.notes.filter(
            (note) => note.pitch === 'Bb4',
        );

        expect(ebNotes.length).toBeGreaterThan(0);
        expect(
            ebNotes.every((note) => note.string === '2' && note.finger === 0.5),
        ).toBe(true);
        expect(gStringBbNotes.length).toBeGreaterThan(0);
        expect(
            gStringBbNotes.every(
                (note) => note.string === '3' && note.finger === 1.5,
            ),
        ).toBe(true);
        expect(aStringBbNotes.length).toBeGreaterThan(0);
        expect(
            aStringBbNotes.every(
                (note) => note.string === '1' && note.finger === 0.5,
            ),
        ).toBe(true);
        const eStringFNotes = banner.notes.filter(
            (note) => note.pitch === 'F5' && note.string === '0',
        );
        expect(eStringFNotes.length).toBeGreaterThan(0);
        expect(eStringFNotes.every((note) => note.finger === 0.5)).toBe(true);
    });
});
