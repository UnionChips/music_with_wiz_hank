const { getSong, listSongs } = require('../../src/services/songCatalog');

function eventsInBar(song, barNumber) {
    return song.notes.filter((note) => note.bar === barNumber);
}

test('Take Five is the Violin Republic sheet in 5/4 with the repeat and endings', () => {
    const song = getSong('take-five');
    expect(song).toBeTruthy();
    expect(song.instrument).toBe('viotin');
    expect(song.title).toBe('Take Five (Paul Desmond)');
    expect(song.composer).toContain('Arrangement: Violin Republic');
    expect(song.key).toBe('1 sharp');
    expect(song.timeSignature).toBe('5/4');
    expect(song.description).toMatch(/DRAFT/);
    expect(song.techniques).toContain('draft');

    const barNumbers = [...new Set(song.notes.map((note) => note.bar))].sort(
        (a, b) => a - b,
    );
    expect(barNumbers).toEqual(
        Array.from({ length: 35 }, (_, index) => index + 1),
    );

    const bar1 = eventsInBar(song, 1);
    expect(bar1).toEqual([
        expect.objectContaining({ pitch: 'rest', role: 'rest', beats: 5 }),
    ]);

    const bar2 = eventsInBar(song, 2).map((note) => note.pitch);
    expect(bar2.slice(0, 5)).toEqual(['rest', 'B3', 'E4', 'G4', 'A4']);

    for (const barNumber of [3, 7, 19, 23]) {
        const grace = eventsInBar(song, barNumber).filter(
            (note) => note.role === 'grace',
        );
        expect(grace.map((note) => note.pitch)).toEqual(['C4', 'C#4']);
    }

    expect(song.sections.map((section) => section.id)).toEqual([
        'intro',
        'head',
        'ending-1',
        'ending-2',
    ]);
    expect(
        song.sections.find((section) => section.id === 'ending-1').title,
    ).toMatch(/bar 26/);
    expect(
        song.sections.find((section) => section.id === 'ending-2').title,
    ).toMatch(/27-35/);

    const beats = song.notes.reduce((sum, note) => sum + note.beats, 0);
    expect(beats).toBe(175);

    const fingerOf = (pitch) =>
        song.notes.find((note) => note.pitch === pitch && note.role !== 'rest');
    expect(fingerOf('A#4')).toMatchObject({ string: '1', finger: 0.5 });
    expect(fingerOf('C#5')).toMatchObject({ string: '1', finger: 2.5 });
    expect(fingerOf('F#4')).toMatchObject({ string: '2', finger: 2.5 });
    expect(fingerOf('C#4')).toMatchObject({ string: '3', finger: 3.5 });
    expect(fingerOf('D#5')).toMatchObject({ string: '1', finger: 3.5 });
    expect(fingerOf('B3')).toMatchObject({ string: '3', finger: 2.5 });

    expect(listSongs('viotin').map((item) => item.id)).toEqual(
        expect.arrayContaining([
            'passacaglia',
            'take-me-out',
            'my-girl',
            'four',
            'take-five',
        ]),
    );
});
