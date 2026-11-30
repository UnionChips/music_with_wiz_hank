const { getSong, listSongs } = require('../../src/services/songCatalog');

const ROOT = /(maj7|m7|7)$/;

function chordRoot(symbol) {
    return symbol.split('/')[0].replace(ROOT, '');
}

function chordsOf(song, startBar) {
    const byBar = new Map();
    for (const note of song.notes) {
        if (!note.bar) continue;
        if (!byBar.has(note.bar)) byBar.set(note.bar, []);
        byBar.get(note.bar).push(note.chord);
    }
    return Array.from({ length: 8 }, (_, index) =>
        byBar.get(startBar + index).join(' '),
    );
}

test('Four is a draft 32-bar Gb ABAC chart with guide tones and a melody placeholder', () => {
    const song = getSong('four');
    expect(song).toBeTruthy();
    expect(song.instrument).toBe('viotin');
    expect(song.title).toBe('Four (Miles Davis)');
    expect(song.composer).toBe('Miles Davis');
    expect(song.key).toBe('Gb major');
    expect(song.timeSignature).toBe('4/4');
    expect(song.defaultTempo).toBeGreaterThanOrEqual(160);
    expect(song.description).toMatch(/DRAFT/);
    expect(song.description).toMatch(/guide tones, not the melody/);
    expect(song.description).toMatch(/TODO/);
    expect(song.techniques).toContain('draft');

    expect(song.sections.map((section) => section.label)).toEqual([
        'Pickup',
        'A',
        'B',
        'A',
        'C',
    ]);
    expect(song.sections.find((section) => section.id === 'a').bars).toEqual([
        1, 8,
    ]);
    expect(song.sections.find((section) => section.id === 'b').bars).toEqual([
        9, 16,
    ]);
    expect(
        song.sections.find((section) => section.id === 'a-reprise').bars,
    ).toEqual([17, 24]);
    expect(song.sections.find((section) => section.id === 'c').bars).toEqual([
        25, 32,
    ]);

    const pickup = song.notes.filter((note) => note.bar === 0);
    expect(pickup).toHaveLength(1);
    expect(pickup[0].pitch).toBe('Db4');
    expect(pickup[0].role).toBe('melody-todo');
    expect(pickup[0].melody).toBe('TODO');
    expect(pickup[0].lyric).toMatch(/TODO/);

    const aChords = [
        'Gbmaj7',
        'Gbmaj7',
        'Gbm7',
        'B7',
        'Abm7',
        'Abm7',
        'Bm7',
        'E7',
    ];
    const bChords = [
        'Gbmaj7/Bb',
        'Am7 D7',
        'Abm7',
        'Db7',
        'Gbmaj7/Bb',
        'Am7 D7',
        'Abm7',
        'Db7',
    ];
    const cChords = [
        'Gbmaj7/Bb',
        'Am7 D7',
        'Abm7',
        'Db7',
        'Bbm7 Am7',
        'Abm7 Db7',
        'Gbmaj7',
        'Gbmaj7',
    ];
    expect(chordsOf(song, 1)).toEqual(aChords);
    expect(chordsOf(song, 9)).toEqual(bChords);
    expect(chordsOf(song, 17)).toEqual(aChords);
    expect(chordsOf(song, 25)).toEqual(cChords);

    const guides = song.notes.filter((note) => note.role === 'guide-tone');
    expect(guides.length).toBeGreaterThan(32);
    expect(
        guides.every((note) => note.lyric2 === 'guide tones, not the melody'),
    ).toBe(true);
    expect(guides.every((note) => note.melody === 'TODO')).toBe(true);
    expect(
        guides.every(
            (note) =>
                note.pitch.replace(/[0-9]/g, '') === chordRoot(note.chord),
        ),
    ).toBe(true);

    const barNumbers = song.notes
        .filter((note) => note.bar > 0)
        .map((note) => note.bar);
    expect(Math.min(...barNumbers)).toBe(1);
    expect(Math.max(...barNumbers)).toBe(32);

    const quarterMs = 833;
    const totalMs = song.notes.reduce((sum, note) => sum + note.duration, 0);
    expect(totalMs).toBe((1 + 32 * 4) * quarterMs);

    const ids = listSongs().map((item) => item.id);
    expect(ids).toEqual(
        expect.arrayContaining([
            'passacaglia',
            'take-me-out',
            'my-girl',
            'four',
            'robotiar-blues-lick',
            'river-of-dreams',
        ]),
    );
    for (const id of [
        'passacaglia',
        'take-me-out',
        'my-girl',
        'robotiar-blues-lick',
        'river-of-dreams',
    ]) {
        expect(getSong(id).notes.length).toBeGreaterThan(0);
    }
});
