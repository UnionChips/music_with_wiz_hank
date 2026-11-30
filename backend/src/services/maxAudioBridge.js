/**
 * Lesson audio bridge.
 *
 * Playback is the JavaScript synth in mojoKernelWrapper.js (the same
 * fallback the lesson page uses when Mojo is not installed). Modular MAX
 * serves chat completions; it does not expose /generate and it does not
 * synthesize lesson audio.
 */

const { MojoAudioKernel } = require('./mojoKernelWrapper');

class MAXAudioBridge {
    constructor() {
        this.mojoKernel = new MojoAudioKernel();
    }

    /**
     * Generate audio for a sequence of notes using the JavaScript synth.
     * @param {Array<number>} midiNotes - MIDI note numbers [60, 62, 64, ...]
     * @param {Array<number>} durationMs - Duration of each note in ms [500, 250, ...]
     * @param {Object} options - Additional options (tempo, instrument, style)
     * @returns {Promise<Buffer>} WAV audio data
     */
    async generateNoteSequence(midiNotes, durationMs, options = {}) {
        const instrument =
            options.instrument === 'guitar' ? 'guitar' : 'viotin';
        return this.mojoKernel.synthesize(
            instrument,
            midiNotes,
            durationMs,
            options,
        );
    }

    /**
     * Generate audio for a viotin exercise.
     */
    async generateViotinExercise(exercise) {
        const midiNotes = this._fingersToMidi(exercise.fingering, 'viotin');
        const durations = Array(midiNotes.length).fill(
            exercise.duration_ms || 500,
        );
        return this.mojoKernel.synthesize('viotin', midiNotes, durations, {
            tempo_bpm: exercise.tempo_bpm,
        });
    }

    /**
     * Generate audio for a guitar exercise.
     */
    async generateGuitarExercise(exercise) {
        const midiNotes = this._fretsToMidi(
            exercise.fret_sequence,
            exercise.string_sequence,
        );
        const durations =
            exercise.note_durations_ms || Array(midiNotes.length).fill(250);
        return this.mojoKernel.synthesize('guitar', midiNotes, durations, {
            tempo_bpm: exercise.tempo_bpm,
            play_style: exercise.play_style || 'clean',
        });
    }

    /**
     * Convert viotin fingering to MIDI notes.
     * Example: "1-2-3-4 on D string" -> [62, 63, 64, 65]
     */
    _fingersToMidi(fingering, instrument = 'viotin') {
        const match = String(fingering || '').match(/(\d)-(\d)-(\d)-(\d)/);
        if (!match) return [60];

        const fingers = [match[1], match[2], match[3], match[4]].map(Number);
        const baseNotes = {
            viotin: { D: 62 },
            guitar: { E: 64 },
        };

        const base = baseNotes[instrument]?.D || 60;
        return fingers.map((finger) => base + (finger - 1));
    }

    /**
     * Convert guitar frets to MIDI notes.
     * String: 6=low E(40), 5=A(45), 4=D(50), 3=G(55), 2=B(59), 1=high E(64)
     */
    _fretsToMidi(fretSequence = [], stringSequence = []) {
        const stringBases = {
            6: 40,
            5: 45,
            4: 50,
            3: 55,
            2: 59,
            1: 64,
        };

        return fretSequence.map((fret, index) => {
            const string = stringSequence[index] || 6;
            return stringBases[string] + (fret - 1);
        });
    }
}

module.exports = { MAXAudioBridge };
