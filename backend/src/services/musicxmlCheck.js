/**
 * Compare the notes the app plays with the MusicXML melody for that song.
 * A mismatch is a pitch, a quarter-length, a bar, or a lyric syllable.
 */

const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('./musicxml');
const { getSong } = require('./songCatalog');

const ROOT = path.join(__dirname, '../../..');
const SCORES = {
    'someone-to-watch-over-me': 'someone-to-watch-over-me.musicxml',
    'take-me-out': 'take-me-out-to-the-ball-game.musicxml',
};

function loadCatalog() {
    return require(path.join(ROOT, 'client/src/songs/staticCatalog.json'));
}

function quartersOf(durationMs, quartersPerBeat) {
    return Math.round((durationMs / 833) * quartersPerBeat * 2) / 2;
}

function checkSong(songId) {
    const fileName = SCORES[songId];
    const xml = fs.readFileSync(path.join(ROOT, 'songs', fileName), 'utf8');
    const score = parseMusicXml(xml);
    const built = getSong(songId);
    const played = loadCatalog().find((song) => song.id === songId);
    const problems = [];
    if (!played) {
        problems.push(`${songId}: missing from the app catalog`);
        return problems;
    }
    if (played.notes.length !== built.notes.length) {
        problems.push(
            `${songId}: catalog has ${played.notes.length} notes, builder has ${built.notes.length}`,
        );
    }
    const count = Math.min(played.notes.length, built.notes.length);
    for (let i = 0; i < count; i += 1) {
        const app = played.notes[i];
        const source = built.notes[i];
        for (const field of [
            'pitch',
            'duration',
            'startTime',
            'lyric',
            'bar',
        ]) {
            const left = app[field] ?? '';
            const right = source[field] ?? '';
            if (left !== right) {
                problems.push(
                    `${songId} note ${i + 1} ${field}: app plays ${left}, builder has ${right}`,
                );
            }
        }
        if ((app.lyric2 || '') !== (source.lyric2 || '')) {
            problems.push(
                `${songId} note ${i + 1} lyric2: app plays ${app.lyric2 || ''}, builder has ${source.lyric2 || ''}`,
            );
        }
    }
    if (score.events.length !== played.notes.length) {
        problems.push(
            `${songId}: MusicXML has ${score.events.length} notes, the app plays ${played.notes.length}`,
        );
    }
    const shared = Math.min(score.events.length, played.notes.length);
    for (let i = 0; i < shared; i += 1) {
        const event = score.events[i];
        const note = played.notes[i];
        const where = `${songId} bar ${event.bar} note ${i + 1}`;
        if (event.pitch !== note.pitch) {
            problems.push(
                `${where} pitch: score ${event.pitch}, app ${note.pitch}`,
            );
        }
        if (event.lyric !== (note.lyric || '')) {
            problems.push(
                `${where} lyric: score "${event.lyric}", app "${note.lyric || ''}"`,
            );
        }
        if (event.lyric2 !== (note.lyric2 || '')) {
            problems.push(
                `${where} second lyric: score "${event.lyric2}", app "${note.lyric2 || ''}"`,
            );
        }
        if (event.bar !== note.bar) {
            problems.push(`${where} bar: score ${event.bar}, app ${note.bar}`);
        }
        const playedQuarters = quartersOf(note.duration, score.quartersPerBeat);
        if (Math.abs(playedQuarters - event.quarters) > 1e-6) {
            problems.push(
                `${where} duration: score ${event.quarters} quarters, app ${playedQuarters}`,
            );
        }
    }
    return problems;
}

function checkLessons() {
    return Object.keys(SCORES).flatMap((songId) => checkSong(songId));
}

module.exports = {
    SCORES,
    checkLessons,
    checkSong,
};
