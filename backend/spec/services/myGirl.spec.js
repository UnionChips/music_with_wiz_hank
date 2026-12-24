const { getSong, listSongs } = require('../../src/services/songCatalog');

test('My Girl is a draft personal-practice chart with its transcribed melody intact', () => {
    const song = getSong('my-girl');
    expect(song).toBeTruthy();
    expect(song.instrument).toBe('viotin');
    expect(song.title).toBe('My Girl');
    expect(song.composer).toBe('William “Smokey” Robinson / Ronald White');
    expect(song.key).toBe('G major');
    expect(song.timeSignature).toBe('4/4');
    expect(song.defaultTempo).toBe(96);
    expect(song.description).toMatch(/DRAFT/);
    expect(song.description).toMatch(/personal practice, not a published lesson/);
    expect(song.description).toMatch(
        /Two verses followed by the chorus, transcribed from the supplied score/,
    );
    expect(song.techniques).toContain('draft');
    expect(song.techniques).toEqual(
        expect.arrayContaining(['melody', 'first position', 'draft']),
    );

    expect(song.notes).toHaveLength(73);
    expect(song.notes[0]).toMatchObject({
        id: 1,
        pitch: 'B4',
        string: '1',
        finger: 1,
        lyric: "I've",
    });
    expect(song.notes.every((note) => note.pitch && note.string !== undefined)).toBe(
        true,
    );
    expect(
        song.notes.every(
            (note) => note.finger !== undefined && note.duration > 0,
        ),
    ).toBe(true);
    expect(song.sections.map((section) => section.title)).toEqual([
        'Verse 1 pickup',
        'Verse 1 line 1',
        'Verse 1 line 2',
        'Verse 1 ending',
        'Verse 2 line 1',
        'Verse 2 line 2',
        'Verse 2 ending',
        'Chorus opening',
        'Chorus line 2',
        'Chorus line 3',
    ]);

    expect(listSongs('viotin').map((item) => item.id)).toEqual(
        expect.arrayContaining(['my-girl', 'four', 'take-five']),
    );
});
