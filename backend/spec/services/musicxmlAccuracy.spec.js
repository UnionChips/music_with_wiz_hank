const fs = require('fs');
const path = require('path');
const { parseMusicXml, toMusicXml } = require('../../src/services/musicxml');
const { checkLessons } = require('../../src/services/musicxmlCheck');

test('the app plays the MusicXML melody for Watch Over Me and Ball Game', () => {
    expect(checkLessons()).toEqual([]);
});

test('a melody round-trips through MusicXML', () => {
    const xml = toMusicXml({
        title: 'Round trip',
        composer: 'Test',
        lyricist: 'Test',
        fifths: -3,
        beats: 2,
        beatType: 2,
        divisions: 2,
        measures: [
            [
                {
                    pitch: 'Eb4',
                    quarters: 0.5,
                    lyric: "There's",
                    lyric2: 'Look-',
                },
                { pitch: 'rest', quarters: 1, lyric: '', lyric2: '' },
                { pitch: 'F#4', quarters: 1.5, lyric: "don't", lyric2: '' },
                { pitch: 'G4', quarters: 1, lyric: '', lyric2: '' },
            ],
        ],
    });
    const score = parseMusicXml(xml);
    expect(score.quartersPerBeat).toBe(2);
    expect(score.beatsPerBar).toBe(2);
    expect(score.events).toEqual([
        {
            pitch: 'Eb4',
            quarters: 0.5,
            lyric: "There's",
            lyric2: 'Look-',
            bar: 1,
        },
        { pitch: 'rest', quarters: 1, lyric: '', lyric2: '', bar: 1 },
        { pitch: 'F#4', quarters: 1.5, lyric: "don't", lyric2: '', bar: 1 },
        { pitch: 'G4', quarters: 1, lyric: '', lyric2: '', bar: 1 },
    ]);
    const file = path.join(
        __dirname,
        '../../../songs/someone-to-watch-over-me.musicxml',
    );
    expect(fs.readFileSync(file, 'utf8')).toMatch(/<fifths>-3<\/fifths>/);
});
