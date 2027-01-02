import { isRestNote } from './runnerTimeline.js';

const STEP = 6;
const SPACE = 12;
const STAFF_HEIGHT = SPACE * 4;
const LETTER = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

// Diatonic steps above the middle line (treble B4, bass D3).
const SHARP_STEPS = {
    treble: [4, 1, 5, 2, -1, 3, 0],
    bass: [2, -1, 3, 0, -3, 1, -2],
};
const FLAT_STEPS = {
    treble: [0, 3, -1, 2, -2, 1, -3],
    bass: [-2, 1, -3, 0, -4, -1, -5],
};

const MAJOR_FIFTHS = {
    C: 0,
    G: 1,
    D: 2,
    A: 3,
    E: 4,
    B: 5,
    'F#': 6,
    'C#': 7,
    F: -1,
    Bb: -2,
    Eb: -3,
    Ab: -4,
    Db: -5,
    Gb: -6,
    Cb: -7,
};

const MINOR_FIFTHS = {
    A: 0,
    E: 1,
    B: 2,
    'F#': 3,
    'C#': 4,
    'G#': 5,
    'D#': 6,
    'A#': 7,
    D: -1,
    G: -2,
    C: -3,
    F: -4,
    Bb: -5,
    Eb: -6,
    Ab: -7,
};

const SCORE_SOURCE = {
    'it-had-to-be-you': 'MusicXML lead sheet — Vln 1 melody and lyrics',
    'as-time-goes-by': 'MusicXML lead sheet — refrain melody and lyrics',
    'as-time-goes-by-guitar':
        'Lesson score — guitar first position, one octave down',
    'sweet-lorraine': 'MusicXML lead sheet — melody and lyrics',
    'someone-to-watch-over-me':
        'Lesson score transcribed from the Eb lead sheet',
    'clair-de-lune': 'Lesson score from the 1905 edition — melody',
    'take-me-out': 'Lesson score of the public-domain chorus',
    'gnossienne-no-3-opening': 'Lesson score of the Mutopia melody',
    'gnossienne-no-3-guitar': 'Lesson score — guitar first position',
    'take-five': 'Lesson score transcribed from the violin sheet',
    'my-girl': 'Lesson score transcribed from the supplied chart',
    passacaglia: 'Lesson score — first-position arrangement',
    'happy-birthday': 'Lesson score — public-domain melody',
    'star-spangled-banner': 'Lesson score — opening verse',
    four: 'Lesson score — guide tones, melody still a draft',
    'robotiar-blues-lick': 'Lesson score — guitar exercise',
    'river-of-dreams': 'Lesson score — practice arrangement',
};

const SIMPLE_VALUES = [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.375, 0.25, 0.125, 0.0625];
const COMPOUND_VALUES = [3, 2, 1.5, 1, 0.75, 0.5, 0.25, 0.125, 0.0625];

function byTime(left, right) {
    const delta =
        (Number(left.startTime) || 0) - (Number(right.startTime) || 0);
    if (delta) return delta;
    return (Number(left.id) || 0) - (Number(right.id) || 0);
}

export function parseMeter(timeSignature) {
    const match = String(timeSignature || '4/4').match(/(\d+)\s*\/\s*(\d+)/);
    const beats = match ? Number(match[1]) : 4;
    const beatType = match ? Number(match[2]) : 4;
    return {
        beats,
        beatType,
        quartersPerBeat: 4 / beatType,
        quartersPerBar: beats * (4 / beatType),
        compound: beatType === 8,
    };
}

export function fifthsForKey(key) {
    const text = String(key || '').trim();
    const counted = text.match(/^(\d+)\s+(sharp|flat)/i);
    if (counted) {
        const count = Number(counted[1]);
        return counted[2].toLowerCase().startsWith('s') ? count : -count;
    }
    const named = text.match(/^([A-G](?:#|b)?)\s+(major|minor)/i);
    if (!named) return 0;
    const tonic = named[1][0].toUpperCase() + named[1].slice(1);
    const table =
        named[2].toLowerCase() === 'minor' ? MINOR_FIFTHS : MAJOR_FIFTHS;
    return table[tonic] ?? 0;
}

export function sheetSource(song) {
    if (!song) return 'Lesson score';
    return (
        SCORE_SOURCE[song.id] ||
        'Lesson score — melody and lyrics from the studio library'
    );
}

export function parsePitch(pitch) {
    const match = String(pitch || '').match(/^([A-G])([#b]?)(\d)$/);
    if (!match) return null;
    return { letter: match[1], accidental: match[2], octave: Number(match[3]) };
}

function midiOf(parsed) {
    const pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[parsed.letter];
    const shift =
        parsed.accidental === '#' ? 1 : parsed.accidental === 'b' ? -1 : 0;
    return (parsed.octave + 1) * 12 + pc + shift;
}

export function clefForNotes(notes) {
    const midis = [];
    for (const note of notes || []) {
        if (isRestNote(note)) continue;
        const parsed = parsePitch(note.pitch);
        if (parsed) midis.push(midiOf(parsed));
    }
    if (!midis.length) return 'treble';
    midis.sort((left, right) => left - right);
    return midis[Math.floor(midis.length / 2)] < 60 ? 'bass' : 'treble';
}

function topLine(clef) {
    return clef === 'bass'
        ? { letter: 'A', octave: 3 }
        : { letter: 'F', octave: 5 };
}

function diatonic(letter, octave) {
    return octave * 7 + LETTER[letter];
}

export function stepsFromTop(pitch, clef) {
    const parsed = parsePitch(pitch);
    if (!parsed) return 4;
    const top = topLine(clef);
    return (
        diatonic(top.letter, top.octave) -
        diatonic(parsed.letter, parsed.octave)
    );
}

function lyricHalfWidth(lyric) {
    const text = String(lyric || '');
    if (!text) return 0;
    return Math.max(10, text.length * 3.8 + 2);
}

function cleanLyric(value, pitch) {
    const text = String(value || '').trim();
    if (!text) return '';
    if (/^[A-G](?:#|b)?$/.test(text)) {
        // A pitch-name lyric is hidden unless a caller passes the note pitch
        // and the word is not that pitch. "A" in this refrain is a real word.
        const spelled = String(pitch || '').replace(/\d+$/, '');
        if (!pitch || spelled === text) return '';
    }
    if (text === 'rest' || text === 'grace') return '';
    return text;
}

export function isOrnamentGrace(note, ordered) {
    if (!(note?.isGraceNote || note?.role === 'grace')) return false;
    const previous = [...ordered]
        .reverse()
        .find(
            (item) =>
                item !== note &&
                item.startTime <= note.startTime &&
                !isRestNote(item) &&
                !(item.isGraceNote || item.role === 'grace'),
        );
    if (!previous) {
        const next = ordered.find(
            (item) =>
                item.startTime > note.startTime &&
                !(item.isGraceNote || item.role === 'grace'),
        );
        if (!next) return true;
        return (
            note.startTime + (Number(note.duration) || 0) > next.startTime + 8
        );
    }
    return (
        note.startTime <
        previous.startTime + (Number(previous.duration) || 0) - 8
    );
}

function studioQuarterMs(meter) {
    if (meter.beatType === 8) return 833 / 1.5;
    if (meter.beatType === 2) return 833 / 2;
    return 833;
}

function onQuarterGrid(duration, quarterMs) {
    const raw = duration / quarterMs;
    const snapped = Math.round(raw * 8) / 8;
    if (snapped <= 0) return false;
    return (
        Math.abs(duration - snapped * quarterMs) <=
        Math.max(6, quarterMs * 0.015)
    );
}

export function quarterMsFor(song, notes) {
    const meter = parseMeter(song?.timeSignature);
    const standard = studioQuarterMs(meter);
    const durations = (notes || [])
        .map((note) => Number(note.duration) || 0)
        .filter((duration) => duration > 0);
    if (!durations.length) return standard;
    const matched = durations.filter((duration) =>
        onQuarterGrid(duration, standard),
    ).length;
    if (matched / durations.length >= 0.75) return standard;
    const sorted = [...durations].sort((left, right) => left - right);
    return sorted[Math.floor(sorted.length / 2)] || standard;
}

function snapQuarters(raw) {
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    const snapped = Math.round(raw * 8) / 8;
    return Math.abs(raw - snapped) < 0.08 ? snapped : Math.max(0.125, snapped);
}

function quartersOf(duration, quarterMs) {
    return snapQuarters((Number(duration) || 0) / quarterMs);
}

function spell(quarters, compound) {
    const values = compound ? COMPOUND_VALUES : SIMPLE_VALUES;
    const parts = [];
    let left = Math.round(quarters * 16) / 16;
    let guard = 0;
    while (left > 0.04 && guard < 12) {
        const part =
            values.find((value) => value <= left + 0.001) ||
            values[values.length - 1];
        parts.push(part);
        left = Math.round((left - part) * 16) / 16;
        guard += 1;
    }
    return parts.length ? parts : [0.25];
}

function noteType(quarters) {
    const kinds = [
        [4, 'whole', 0],
        [3, 'half', 1],
        [2, 'half', 0],
        [1.5, 'quarter', 1],
        [1, 'quarter', 0],
        [0.75, 'eighth', 1],
        [0.5, 'eighth', 0],
        [0.375, '16th', 1],
        [0.25, '16th', 0],
        [0.125, '32nd', 0],
        [0.0625, '64th', 0],
    ];
    let best = kinds[kinds.length - 1];
    let error = Infinity;
    for (const kind of kinds) {
        const next = Math.abs(kind[0] - quarters);
        if (next < error) {
            best = kind;
            error = next;
        }
    }
    return { type: best[1], dots: best[2] };
}

function flagCount(type) {
    if (type === 'eighth') return 1;
    if (type === '16th') return 2;
    if (type === '32nd') return 3;
    if (type === '64th') return 4;
    return 0;
}

function keyAccidentals(fifths) {
    const map = {};
    if (fifths > 0)
        SHARP_ORDER.slice(0, fifths).forEach((letter) => {
            map[letter] = 1;
        });
    if (fifths < 0)
        FLAT_ORDER.slice(0, -fifths).forEach((letter) => {
            map[letter] = -1;
        });
    return map;
}

function accidentalGlyph(pitch, keyMap, state) {
    const parsed = parsePitch(pitch);
    if (!parsed) return '';
    const written =
        parsed.accidental === '#' ? 1 : parsed.accidental === 'b' ? -1 : 0;
    const id = `${parsed.letter}${parsed.octave}`;
    const current = state.has(id) ? state.get(id) : keyMap[parsed.letter] || 0;
    state.set(id, written);
    if (written === current) return '';
    if (written === 1) return '#';
    if (written === -1) return 'b';
    return 'n';
}

function measureSpans(notes, meter, quarterMs) {
    const ordered = [...notes].sort(byTime);
    const barMs = meter.quartersPerBar * quarterMs;
    const endTime = Math.max(
        ...ordered.map(
            (note) =>
                (Number(note.startTime) || 0) +
                Math.max(0, Number(note.duration) || 0),
        ),
    );
    const barred = ordered.filter((note) => Number.isFinite(Number(note.bar)));
    let anchors;
    if (barred.length >= ordered.length * 0.6) {
        const firstAt = new Map();
        for (const note of ordered) {
            const bar = Number(note.bar);
            if (!Number.isFinite(bar)) continue;
            const previous = firstAt.get(bar);
            if (previous == null || note.startTime < previous)
                firstAt.set(bar, note.startTime);
        }
        anchors = [...firstAt.entries()]
            .map(([bar, time]) => ({ bar, time }))
            .sort(
                (left, right) => left.time - right.time || left.bar - right.bar,
            );
    } else {
        anchors = [];
        const origin = ordered[0].startTime;
        let bar = 1;
        for (
            let time = origin;
            time < endTime - 1 && anchors.length < 4000;
            time += barMs
        ) {
            anchors.push({ bar, time });
            bar += 1;
        }
    }
    const spans = [];
    for (let index = 0; index < anchors.length; index += 1) {
        const start = anchors[index].time;
        const next =
            index + 1 < anchors.length ? anchors[index + 1].time : endTime;
        const span = Math.max(0, next - start);
        if (span <= barMs * 1.15) {
            spans.push({
                bar: anchors[index].bar,
                time: start,
                end: Math.max(next, start + 1),
            });
            continue;
        }
        let cursor = start;
        let part = 0;
        while (cursor < next - barMs * 0.08 && part < 64) {
            const sliceEnd = Math.min(next, cursor + barMs);
            spans.push({
                bar: part === 0 ? anchors[index].bar : null,
                time: cursor,
                end: sliceEnd,
            });
            cursor = sliceEnd;
            part += 1;
        }
    }
    return spans.length
        ? spans
        : [{ bar: 1, time: ordered[0].startTime, end: endTime }];
}

function measureAt(measures, time) {
    const found = measures.find(
        (measure) => time >= measure.time - 15 && time < measure.end - 15,
    );
    if (found) return found;
    let best = measures[0];
    let bestDistance = Infinity;
    for (const measure of measures) {
        const distance =
            time < measure.time
                ? measure.time - time
                : time > measure.end
                  ? time - measure.end
                  : 0;
        if (distance < bestDistance) {
            best = measure;
            bestDistance = distance;
        }
    }
    return best;
}

function beatGroupQuarters(meter) {
    if (meter.beatType === 8) return 1.5;
    if (meter.beatType === 2) return 2;
    return 1;
}

function assignBeams(notes, meter, middleY) {
    const beat = beatGroupQuarters(meter);
    let current = [];
    let groupId = 0;
    const beams = [];
    const flush = () => {
        if (current.length >= 2) {
            const average =
                current.reduce((sum, note) => sum + note.y, 0) / current.length;
            const stemUp = average > middleY;
            const beamY = stemUp
                ? Math.min(...current.map((note) => note.y)) - 34
                : Math.max(...current.map((note) => note.y)) + 34;
            current.forEach((note, index) => {
                note.stem = stemUp ? 'up' : 'down';
                note.beam = {
                    id: groupId,
                    index,
                    count: current.length,
                    stemUp,
                    beamY,
                    flags: flagCount(note.type) || 1,
                };
            });
            beams.push({
                id: groupId,
                stemUp,
                beamY,
                notes: current.map((note) => ({
                    x: note.x,
                    y: note.y,
                    flags: flagCount(note.type) || 1,
                })),
            });
            groupId += 1;
        }
        current = [];
    };
    for (const note of notes) {
        const short = !note.rest && !note.grace && note.quarters < 1;
        const group = Math.floor(((note.startQ || 0) + 0.001) / beat);
        if (!short) {
            flush();
            continue;
        }
        if (current.length && current[0].beatGroup !== group) flush();
        note.beatGroup = group;
        current.push(note);
    }
    flush();
    return beams;
}

function headerWidth(fifths, showTime) {
    return 46 + Math.min(7, Math.abs(fifths)) * 12 + (showTime ? 28 : 0) + 8;
}

export function expectedSheetPitches(notes) {
    const ordered = [...(notes || [])].sort(byTime);
    return ordered
        .filter((note) => !isOrnamentGrace(note, ordered))
        .map((note) => (isRestNote(note) ? 'rest' : note.pitch));
}

export function sheetRhythmicPitches(model) {
    const drawn = (model?.systems || []).flatMap((system) =>
        system.measures.flatMap((measure) => measure.notes),
    );
    const pitches = [];
    for (const note of drawn) {
        if (note.grace) continue;
        if (
            note.tieFrom &&
            pitches.length &&
            pitches[pitches.length - 1] === (note.rest ? 'rest' : note.pitch)
        ) {
            continue;
        }
        pitches.push(note.rest ? 'rest' : note.pitch);
    }
    return pitches;
}

export function buildSheet(song) {
    const notes = [...(song?.notes || [])].sort(byTime);
    const title = song?.title || 'Sheet music';
    const meter = parseMeter(song?.timeSignature);
    const fifths = fifthsForKey(song?.key);
    const clef = clefForNotes(notes);
    const source = sheetSource(song);
    if (!notes.length) {
        return {
            title,
            composer: song?.composer || '',
            key: song?.key || '',
            timeSignature: song?.timeSignature || '4/4',
            fifths,
            clef,
            source,
            width: 420,
            height: 140,
            systems: [],
            empty: true,
        };
    }

    const quarterMs = quarterMsFor(song, notes);
    const pxPerQuarter = notes.some(
        (note) => cleanLyric(note.lyric) || cleanLyric(note.lyric2),
    )
        ? 46
        : 34;
    const ornaments = new Set(
        notes.filter((note) => isOrnamentGrace(note, notes)),
    );
    const spans = measureSpans(notes, meter, quarterMs);
    const measures = spans.map((span) => ({ ...span, events: [] }));

    for (const note of notes) {
        if (ornaments.has(note)) {
            const host = notes.find(
                (item) =>
                    !ornaments.has(item) &&
                    item.startTime >= note.startTime - 1,
            );
            const hostMeasure = measureAt(
                measures,
                host ? host.startTime : note.startTime,
            );
            hostMeasure.events.push({
                note,
                ornament: true,
                quarters: 0,
                startQ: 0,
                host,
            });
            continue;
        }
        let remaining = quartersOf(note.duration, quarterMs) || 0.25;
        let cursor = Number(note.startTime) || 0;
        let first = true;
        let guard = 0;
        while (remaining > 0.05 && guard < 24) {
            guard += 1;
            const measure = measureAt(measures, cursor);
            const roomQ = Math.max(0, (measure.end - cursor) / quarterMs);
            let take = remaining;
            let tiesForward = false;
            if (roomQ + 0.12 < remaining) {
                if (roomQ < 0.2) {
                    cursor = measure.end;
                    continue;
                }
                take = Math.max(0.125, Math.floor((roomQ + 0.001) * 8) / 8);
                tiesForward = true;
            }
            measure.events.push({
                note,
                ornament: false,
                quarters: take,
                startQ: Math.max(0, (cursor - measure.time) / quarterMs),
                tieFrom: !first,
                tieToNext: tiesForward,
                first,
            });
            remaining = snapQuarters(remaining - take);
            cursor += take * quarterMs;
            first = false;
            if (take <= 0) break;
        }
    }

    const keyMap = keyAccidentals(fifths);
    let minStep = 0;
    let maxStep = 8;
    let lyric2Used = false;
    for (const note of notes) {
        if (isRestNote(note) || ornaments.has(note)) continue;
        const steps = stepsFromTop(note.pitch, clef);
        minStep = Math.min(minStep, steps);
        maxStep = Math.max(maxStep, steps);
        if (cleanLyric(note.lyric2)) lyric2Used = true;
    }
    const above = Math.max(0, -minStep) * STEP;
    const below = Math.max(STAFF_HEIGHT, maxStep * STEP);
    const staffTop = 26 + above;
    const middleY = staffTop + 2 * SPACE;
    const lyricY = staffTop + below + 28;
    const systemHeight = lyricY + (lyric2Used ? 16 : 0) + 16;

    const prepared = measures.map((measure) => {
        const spanQ = Math.max(0.5, (measure.end - measure.time) / quarterMs);
        const rhythmic = measure.events.filter((event) => !event.ornament);
        const onlyRests =
            rhythmic.length > 0 &&
            rhythmic.every((event) => isRestNote(event.note));
        const restQuarters = rhythmic.reduce(
            (sum, event) => sum + event.quarters,
            0,
        );
        const fullBar = Math.abs(spanQ - meter.quartersPerBar) < 0.15;
        const fills = Math.abs(restQuarters - spanQ) < 0.2;
        const state = new Map();
        const placed = [];
        if (onlyRests && fullBar && fills && rhythmic.length === 1) {
            placed.push({
                rest: true,
                grace: false,
                pitch: 'rest',
                lyric: '',
                lyric2: '',
                quarters: meter.quartersPerBar,
                startQ: 0,
                type: 'whole',
                dots: 0,
                accidental: '',
                tieFrom: false,
                tieToNext: false,
                wholeMeasure: true,
                stem: null,
            });
        } else {
            let previousLyric2 = '';
            for (const event of rhythmic) {
                const parts = spell(event.quarters, meter.compound);
                let consumed = 0;
                parts.forEach((part, index) => {
                    const rest = isRestNote(event.note);
                    const typed = noteType(part);
                    const lyric =
                        index === 0 && event.first
                            ? cleanLyric(
                                  event.note.lyric,
                                  song?.id === 'as-time-goes-by' ||
                                  song?.id === 'as-time-goes-by-guitar'
                                      ? event.note.pitch
                                      : '',
                              )
                            : '';
                    const rawLyric2 =
                        index === 0 && event.first
                            ? cleanLyric(event.note.lyric2)
                            : '';
                    const lyric2 =
                        rawLyric2 &&
                        (rawLyric2.length <= 18 || rawLyric2 !== previousLyric2)
                            ? rawLyric2
                            : '';
                    if (lyric2) previousLyric2 = lyric2;
                    const y = rest
                        ? middleY
                        : staffTop +
                          stepsFromTop(event.note.pitch, clef) * STEP;
                    const stem =
                        rest || typed.type === 'whole'
                            ? null
                            : y > middleY
                              ? 'up'
                              : 'down';
                    placed.push({
                        rest,
                        grace: false,
                        pitch: rest ? 'rest' : event.note.pitch,
                        lyric,
                        lyric2,
                        quarters: part,
                        startQ: event.startQ + consumed,
                        type: typed.type,
                        dots: typed.dots,
                        accidental: rest
                            ? ''
                            : accidentalGlyph(event.note.pitch, keyMap, state),
                        tieFrom: event.tieFrom || index > 0,
                        tieToNext:
                            event.tieToNext ||
                            index < parts.length - 1 ||
                            (index === parts.length - 1 &&
                                Boolean(event.note.tieToNext)),
                        wholeMeasure: false,
                        stem,
                        y,
                    });
                    consumed += part;
                });
            }
        }
        const graceEvents = measure.events.filter((event) => event.ornament);
        const contentCount = placed.length + graceEvents.length;
        const timeWidth = 18 + spanQ * pxPerQuarter + 14;
        const minWidth =
            18 + Math.max(1, contentCount) * (pxPerQuarter > 40 ? 22 : 18) + 14;
        // Sixteenth-note syllables sit closer than the lyric text is wide.
        // Widen the bar so neighboring syllables stay readable. Pitches and
        // rhythms stay the written ones.
        let lyricPx = pxPerQuarter;
        const lyricNotes =
            song?.id === 'as-time-goes-by' ||
            song?.id === 'as-time-goes-by-guitar'
                ? placed.filter((note) => note.lyric)
                : [];
        for (let index = 1; index < lyricNotes.length; index += 1) {
            const previous = lyricNotes[index - 1];
            const current = lyricNotes[index];
            const gapQ = current.startQ - previous.startQ;
            if (gapQ < 0.05) continue;
            const need =
                lyricHalfWidth(previous.lyric) +
                lyricHalfWidth(current.lyric) +
                6;
            lyricPx = Math.max(lyricPx, need / gapQ);
        }
        const lyricWidth = 18 + spanQ * lyricPx + 14;
        const width = Math.max(timeWidth, minWidth, lyricWidth, 56);
        const scale = spanQ > 0 ? (width - 28) / (spanQ * pxPerQuarter) : 1;
        for (const note of placed) {
            note.relX = 16 + note.startQ * pxPerQuarter * scale;
        }
        for (const event of graceEvents) {
            const host =
                placed.find(
                    (note) =>
                        !note.rest &&
                        note.pitch === event.host?.pitch &&
                        !note.tieFrom,
                ) || placed.find((note) => !note.rest);
            const y = staffTop + stepsFromTop(event.note.pitch, clef) * STEP;
            placed.unshift({
                rest: false,
                grace: true,
                pitch: event.note.pitch,
                lyric: '',
                lyric2: '',
                quarters: 0,
                startQ: host ? host.startQ : 0,
                type: 'eighth',
                dots: 0,
                accidental: accidentalGlyph(event.note.pitch, keyMap, state),
                tieFrom: false,
                tieToNext: false,
                wholeMeasure: false,
                stem: 'up',
                y,
                relX: Math.max(8, (host ? host.relX : 16) - 16),
            });
        }
        return { ...measure, spanQ, notes: placed, width, scale };
    });

    const pageWidth = 980;
    const systems = [];
    let system = null;
    let cursorX = 0;
    const pushSystem = (showTime) => {
        system = {
            y: 0,
            staffTop,
            middleY,
            lyricY,
            height: systemHeight,
            showTime,
            clef,
            fifths,
            meter,
            measures: [],
            beams: [],
            width: 0,
        };
        systems.push(system);
        cursorX = headerWidth(fifths, showTime);
    };
    pushSystem(true);
    for (const measure of prepared) {
        if (system.measures.length && cursorX + measure.width > pageWidth)
            pushSystem(false);
        measure.x = cursorX;
        measure.number =
            Number.isFinite(Number(measure.bar)) && Number(measure.bar) > 0
                ? Number(measure.bar)
                : null;
        for (const note of measure.notes) note.x = measure.x + note.relX;
        system.measures.push(measure);
        system.beams.push(...assignBeams(measure.notes, meter, middleY));
        cursorX += measure.width;
        system.width = cursorX;
    }
    if (prepared.length) {
        prepared[prepared.length - 1].final = true;
    }
    // A downward beam can reach the lyric line. Drop the lyrics on this
    // refrain so the beam and the syllable stay separate. Other songs keep
    // the shared system height.
    if (
        song?.id === 'as-time-goes-by' ||
        song?.id === 'as-time-goes-by-guitar'
    ) {
        for (const item of systems) {
            const down = item.beams.filter((beam) => !beam.stemUp);
            if (!down.length) continue;
            const lowest = Math.max(...down.map((beam) => beam.beamY));
            const need = lowest + 18;
            if (need > item.lyricY) {
                const extra = need - item.lyricY;
                item.lyricY += extra;
                item.height += extra;
            }
        }
        let y = 6;
        for (const item of systems) {
            item.y = y;
            y += item.height + 10;
        }
    } else {
        systems.forEach((item, index) => {
            item.y = 6 + index * (systemHeight + 10);
        });
    }
    const width = Math.max(360, ...systems.map((item) => item.width)) + 12;
    const last = systems[systems.length - 1];
    const height = systems.length ? last.y + last.height + 8 : 140;
    return {
        title,
        composer: song?.composer || '',
        key: song?.key || '',
        timeSignature: `${meter.beats}/${meter.beatType}`,
        fifths,
        clef,
        source,
        width,
        height,
        systems,
        empty: false,
        crossSystemTies:
            song?.id === 'as-time-goes-by' ||
            song?.id === 'as-time-goes-by-guitar',
    };
}
