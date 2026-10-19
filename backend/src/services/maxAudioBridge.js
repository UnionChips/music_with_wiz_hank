/**
 * MAX Audio Bridge
 * Calls Modular MAX for low-latency audio synthesis
 * Generates notes/exercises for both viotin and guitar
 */

const http = require('http');
const { MojoAudioKernel } = require('./mojoKernelWrapper');

class MAXAudioBridge {
    constructor(maxUrl = process.env.MAX_AUDIO_URL || 'http://max-amd:8000') {
        this.maxUrl = maxUrl;
        this.isHealthy = false;
        this.mojoKernel = new MojoAudioKernel();
        this._healthCheck();
    }

    async _healthCheck() {
        try {
            const response = await this._request('/health', 'GET');
            this.isHealthy = true;
            console.log('✓ MAX Audio Bridge connected:', this.maxUrl);
        } catch (error) {
            console.warn('⚠️  MAX Audio Bridge not available:', error.message);
            this.isHealthy = false;
        }
    }

    /**
     * Generate audio for a sequence of notes
     * @param {Array<number>} midiNotes - MIDI note numbers [60, 62, 64, ...]
     * @param {Array<number>} durationMs - Duration of each note in ms [500, 250, ...]
     * @param {Object} options - Additional options (tempo, style, etc.)
     * @returns {Promise<Buffer>} WAV audio data
     */
    async generateNoteSequence(midiNotes, durationMs, options = {}) {
        if (!this.isHealthy) {
            console.warn('MAX Audio not available, falling back to silent audio');
            return this._createSilentAudio(durationMs.reduce((a, b) => a + b, 0));
        }

        try {
            const payload = {
                task: 'generate_audio',
                midi_notes: midiNotes,
                durations_ms: durationMs,
                tempo_bpm: options.tempo_bpm || 120,
                instrument: options.instrument || 'sine',  // 'sine', 'viotin', 'guitar'
                style: options.style || 'clean',  // 'clean', 'distortion', 'lead'
            };

            const response = await this._request('/generate', 'POST', payload);
            return Buffer.from(response.audio, 'base64');
        } catch (error) {
            console.error('Error generating audio via MAX:', error);
            return this._createSilentAudio(durationMs.reduce((a, b) => a + b, 0));
        }
    }

    /**
     * Generate audio for a viotin exercise
     */
    async generateViotinExercise(exercise) {
        // Try Mojo kernel first (ultra-fast), fall back to MAX
        try {
            console.log('🔥 Using Mojo kernel for viotin synthesis...');
            const kernel = await this.mojoKernel.compileViotinKernel();
            const midiNotes = this._fingersToMidi(exercise.fingering, 'viotin');
            const durations = Array(midiNotes.length).fill(exercise.duration_ms || 500);
            return await kernel(midiNotes, durations, { tempo_bpm: exercise.tempo_bpm });
        } catch (error) {
            console.warn('Mojo synthesis failed, falling back to MAX:', error.message);
            // Fallback to MAX
            const midiNotes = this._fingersToMidi(exercise.fingering, 'viotin');
            const durations = Array(midiNotes.length).fill(exercise.duration_ms || 500);
            return this.generateNoteSequence(midiNotes, durations, {
                instrument: 'viotin',
                tempo_bpm: exercise.tempo_bpm,
                style: 'clean',
            });
        }
    }

    /**
     * Generate audio for a guitar exercise
     */
    async generateGuitarExercise(exercise) {
        // Try Mojo kernel first (ultra-fast), fall back to MAX
        try {
            console.log('🔥 Using Mojo kernel for guitar synthesis...');
            const kernel = await this.mojoKernel.compileGuitarKernel();
            const midiNotes = this._fretsToMidi(
                exercise.fret_sequence,
                exercise.string_sequence
            );
            const durations = exercise.note_durations_ms || Array(midiNotes.length).fill(250);
            return await kernel(midiNotes, durations, {
                tempo_bpm: exercise.tempo_bpm,
                play_style: exercise.play_style || 'clean',
            });
        } catch (error) {
            console.warn('Mojo synthesis failed, falling back to MAX:', error.message);
            // Fallback to MAX
            const midiNotes = this._fretsToMidi(
                exercise.fret_sequence,
                exercise.string_sequence
            );
            const durations = exercise.note_durations_ms || Array(midiNotes.length).fill(250);
            return this.generateNoteSequence(midiNotes, durations, {
                instrument: 'guitar',
                tempo_bpm: exercise.tempo_bpm,
                style: exercise.play_style || 'clean',
            });
        }
    }

    /**
     * Convert viotin fingering to MIDI notes
     * Example: "1-2-3-4 on D string" -> [62, 63, 64, 65]
     */
    _fingersToMidi(fingering, instrument = 'viotin') {
        // Simplified parsing - in production, use more robust parsing
        const match = fingering.match(/(\d)-(\d)-(\d)-(\d)/);
        if (!match) return [60];  // Default middle C

        const fingers = [match[1], match[2], match[3], match[4]].map(Number);
        const baseNotes = {
            'viotin': { 'D': 62 },  // D string for viotin
            'guitar': { 'E': 64 },  // Low E for guitar
        };

        const base = baseNotes[instrument]?.['D'] || 60;
        return fingers.map(f => base + (f - 1));
    }

    /**
     * Convert guitar frets to MIDI notes
     * String: 6=low E(40), 5=A(45), 4=D(50), 3=G(55), 2=B(59), 1=high E(64)
     */
    _fretsToMidi(fretSequence, stringSequence) {
        const stringBases = {
            6: 40,   // Low E
            5: 45,   // A
            4: 50,   // D
            3: 55,   // G
            2: 59,   // B
            1: 64,   // High E
        };

        return fretSequence.map((fret, i) => {
            const string = stringSequence[i] || 6;
            return stringBases[string] + (fret - 1);
        });
    }

    /**
     * Create silent audio (fallback when MAX unavailable)
     */
    _createSilentAudio(totalMs) {
        const sampleRate = 44100;
        const numSamples = Math.ceil((totalMs / 1000) * sampleRate);
        const silence = Buffer.alloc(numSamples * 2, 0);  // 16-bit samples

        return this._createWavHeader(silence, sampleRate);
    }

    /**
     * Create WAV file header
     */
    _createWavHeader(pcmData, sampleRate = 44100) {
        const buf = Buffer.allocUnsafe(44 + pcmData.length);

        // RIFF header
        buf.write('RIFF', 0);
        buf.writeUInt32LE(36 + pcmData.length, 4);
        buf.write('WAVE', 8);

        // fmt sub-chunk
        buf.write('fmt ', 12);
        buf.writeUInt32LE(16, 16);  // Sub-chunk size
        buf.writeUInt16LE(1, 20);   // Audio format (1 = PCM)
        buf.writeUInt16LE(1, 22);   // Channels
        buf.writeUInt32LE(sampleRate, 24);
        buf.writeUInt32LE(sampleRate * 2, 28);  // Byte rate
        buf.writeUInt16LE(2, 32);   // Block align
        buf.writeUInt16LE(16, 34);  // Bits per sample

        // data sub-chunk
        buf.write('data', 36);
        buf.writeUInt32LE(pcmData.length, 40);
        pcmData.copy(buf, 44);

        return buf;
    }

    /**
     * Generic HTTP request to MAX
     */
    _request(path, method = 'GET', body = null) {
        return new Promise((resolve, reject) => {
            try {
                const url = new URL(this.maxUrl + path);
                const options = {
                    hostname: url.hostname,
                    port: url.port,
                    path: url.pathname + url.search,
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    timeout: 30000,
                };

                const req = http.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => (data += chunk));
                    res.on('end', () => {
                        try {
                            resolve(JSON.parse(data));
                        } catch {
                            resolve(data);
                        }
                    });
                });

                req.on('error', reject);
                req.on('timeout', () => {
                    req.destroy();
                    reject(new Error('MAX request timeout'));
                });

                if (body) {
                    req.write(JSON.stringify(body));
                }
                req.end();
            } catch (error) {
                reject(error);
            }
        });
    }
}

module.exports = { MAXAudioBridge };

