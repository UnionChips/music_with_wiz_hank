/**
 * As Time Goes By guitar chart, first position.
 * The corrected Viotin refrain is moved down exactly one octave.
 * Every note moves by the same octave, so the melody keeps its shape.
 * Standard tuning, frets 0–4. A note outside that range is an error:
 * notes are not shifted one by one.
 */

const { asTimeGoesBy } = require('./asTimeGoesBy');
const {
    midiOf,
    spotsFor,
    OPEN_MIDI,
    MAX_FRET,
} = require('./gnossienneGuitar');

function transposeDownOctave(pitch) {
    const match = String(pitch).match(/^([A-G][#b]?)(\d)$/);
    if (!match) throw new Error(`Bad pitch ${pitch}`);
    const octave = Number(match[2]) - 1;
    if (octave < 0) throw new Error(`${pitch} cannot move down an octave`);
    return `${match[1]}${octave}`;
}

function chooseSpot(spots, previous) {
    if (!previous) {
        return [...spots].sort(
            (left, right) =>
                left.fret - right.fret || left.string - right.string,
        )[0];
    }
    return [...spots].sort((left, right) => {
        const leftCost =
            Math.abs(left.string - previous.string) * 2 +
            Math.abs(left.fret - previous.fret);
        const rightCost =
            Math.abs(right.string - previous.string) * 2 +
            Math.abs(right.fret - previous.fret);
        return (
            leftCost - rightCost ||
            left.fret - right.fret ||
            left.string - right.string
        );
    })[0];
}

function placeOctaveDown(pitch, previous) {
    const played = transposeDownOctave(pitch);
    const midi = midiOf(played);
    const spots = spotsFor(midi);
    if (!spots.length) {
        throw new Error(
            `${played} is outside guitar frets 0–${MAX_FRET} after the octave drop`,
        );
    }
    const spot = chooseSpot(spots, previous);
    if (midi !== OPEN_MIDI[spot.string] + spot.fret) {
        throw new Error(
            `${played} does not match string ${spot.string} fret ${spot.fret}`,
        );
    }
    return {
        pitch: played,
        writtenPitch: pitch,
        octaveShift: -1,
        string: spot.string,
        fret: spot.fret,
        finger: spot.finger,
    };
}

function buildAsTimeGoesByGuitar(source = asTimeGoesBy) {
    const notes = [];
    let previous = null;
    for (const note of source.notes) {
        if (note.pitch === 'rest' || note.role === 'rest') {
            notes.push({
                ...note,
                string: 3,
                fret: null,
                finger: 0,
                pitch: 'rest',
                writtenPitch: 'rest',
                octaveShift: 0,
            });
            continue;
        }
        const placed = placeOctaveDown(note.pitch, previous);
        previous = placed;
        notes.push({
            ...note,
            string: placed.string,
            fret: placed.fret,
            finger: placed.finger,
            pitch: placed.pitch,
            writtenPitch: placed.writtenPitch,
            octaveShift: placed.octaveShift,
        });
    }

    const sounding = notes.filter((note) => note.pitch !== 'rest');
    const pitches = sounding.map((note) => note.pitch);
    const lowest = [...sounding].sort(
        (left, right) => midiOf(left.pitch) - midiOf(right.pitch),
    )[0];
    const highest = [...sounding].sort(
        (left, right) => midiOf(right.pitch) - midiOf(left.pitch),
    )[0];

    return {
        ...source,
        id: 'as-time-goes-by-guitar',
        instrument: 'guitar',
        title: 'As Time Goes By — Guitar, First Position',
        shortTitle: 'As Time Goes By Guitar',
        description:
            'Refrain melody on guitar, the Viotin notes moved down one octave. Standard tuning, frets 0–4. Same lyrics and tempo as the Viotin lesson. Public Domain since Jan 1, 2027. Herman Hupfeld, 1931.',
        techniques: [
            'first position',
            'frets 0-4',
            'one finger per fret',
            'standard tuning',
        ],
        chartSummary:
            'Eb major · 4/4 · quarter = 40 · Refrain · guitar, one octave down · frets 0–4',
        chartBlurb:
            'Refrain melody and lyrics, moved down one octave for guitar. No chord symbols.',
        notes,
        octaveShift: -1,
        guitarRange: {
            lowest: lowest.pitch,
            highest: highest.pitch,
            pitches: [...new Set(pitches)].sort(
                (left, right) => midiOf(left) - midiOf(right),
            ),
        },
        lesson: {
            ...source.lesson,
            steps: source.lesson.steps.map((step) =>
                step.id === 'hook'
                    ? {
                          ...step,
                          hint: 'Pickup: G eighth. Then Ab, G, F, Eb, and F held on this. The whole melody is one octave below the Viotin lesson.',
                      }
                    : step,
            ),
        },
        tutorial: {
            ...source.tutorial,
            sectionTitle: 'Refrain melody, guitar first position',
            level: 'Eb major · 4/4 · quarter = 40 · frets 0–4',
            steps: [
                'Play the same refrain as the Viotin lesson, from the pickup through the second ending. Every note is one octave lower, and the melody keeps its shape.',
                'Stay in first position, frets 0–4. Open string is finger 0, and frets 1–4 use fingers 1–4. The range is Eb3 to G4.',
                'The bridge is the hard passage: Moonlight ties a C eighth to a C quarter. On "never", the notes are C, Db, C, B natural, C. On "jealousy", the notes are C, D natural, C, B natural, C.',
            ],
            hankNotes: {
                ...source.tutorial.hankNotes,
                why: 'Hardest passage on the refrain. Printed bars 17–20. Moonlight and Hearts full of passion each tie a C eighth into a C quarter, then land on songs or passion. The line "never out of date" steps C, Db, C, B natural, C. The line "jealousy and hate" steps C, D natural, C, B natural, C. Practice this loop at 28 before the full refrain.',
            },
            changes:
                'Refrain only. The verse is omitted. The corrected Viotin melody is moved down exactly one octave for guitar, frets 0–4. No note is shifted on its own. Quarter = 40 is the lesson tempo. Slow practice is 28. Nothing is padded.',
        },
    };
}

module.exports = {
    transposeDownOctave,
    placeOctaveDown,
    buildAsTimeGoesByGuitar,
    asTimeGoesByGuitar: buildAsTimeGoesByGuitar(),
};
