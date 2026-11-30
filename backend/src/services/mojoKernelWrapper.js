/**
 * Lesson audio helper.
 * If the `mojo` command exists it is probed, but this repo does not ship
 * Mojo kernels. Playback uses the JavaScript synth in this file.
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

class MojoAudioKernel {
    constructor() {
        this.mojoPath = '/opt/modular/mojo/bin/mojo'; // Default Mojo install
        this.isAvailable = false;
        this.kernelCache = new Map();
        this._checkMojoAvailability();
    }

    _checkMojoAvailability() {
        try {
            const result = require('child_process').execSync(
                'command -v mojo',
                {
                    encoding: 'utf-8',
                    stdio: ['ignore', 'pipe', 'ignore'],
                },
            );
            this.mojoPath = result.trim();
            this.isAvailable = Boolean(this.mojoPath);
            console.log('✓ Mojo compiler found:', this.mojoPath);
        } catch (error) {
            console.warn(
                '⚠️  Mojo not available. Using fallback audio synthesis.',
            );
            this.isAvailable = false;
        }
    }

    /**
     * Compile Mojo kernel for viotin synthesis
     */
    async compileViotinKernel() {
        if (this.kernelCache.has('viotin')) {
            return this.kernelCache.get('viotin');
        }

        if (!this.isAvailable) {
            return this._getFallbackViotinKernel();
        }

        try {
            const mojoFile = path.join(__dirname, 'mojoAudio.mojo');
            const outputBinary = path.join(
                __dirname,
                '.cache',
                'viotin_synth.out',
            );

            // Create cache directory
            if (!fs.existsSync(path.join(__dirname, '.cache'))) {
                fs.mkdirSync(path.join(__dirname, '.cache'), {
                    recursive: true,
                });
            }

            // Compile with Mojo
            await this._executeMojo([
                mojoFile,
                '-o',
                outputBinary,
                '-D',
                'INSTRUMENT=viotin',
                '-D',
                'OPTIMIZE_LEVEL=3',
            ]);

            this.kernelCache.set('viotin', outputBinary);
            console.log('✓ Viotin kernel compiled:', outputBinary);
            return outputBinary;
        } catch (error) {
            console.warn(
                'Mojo compilation failed, using fallback:',
                error.message,
            );
            return this._getFallbackViotinKernel();
        }
    }

    /**
     * Compile Mojo kernel for guitar synthesis
     */
    async compileGuitarKernel() {
        if (this.kernelCache.has('guitar')) {
            return this.kernelCache.get('guitar');
        }

        if (!this.isAvailable) {
            return this._getFallbackGuitarKernel();
        }

        try {
            const mojoFile = path.join(__dirname, 'mojoAudio.mojo');
            const outputBinary = path.join(
                __dirname,
                '.cache',
                'guitar_synth.out',
            );

            if (!fs.existsSync(path.join(__dirname, '.cache'))) {
                fs.mkdirSync(path.join(__dirname, '.cache'), {
                    recursive: true,
                });
            }

            await this._executeMojo([
                mojoFile,
                '-o',
                outputBinary,
                '-D',
                'INSTRUMENT=guitar',
                '-D',
                'OPTIMIZE_LEVEL=3',
            ]);

            this.kernelCache.set('guitar', outputBinary);
            console.log('✓ Guitar kernel compiled:', outputBinary);
            return outputBinary;
        } catch (error) {
            console.warn(
                'Mojo compilation failed, using fallback:',
                error.message,
            );
            return this._getFallbackGuitarKernel();
        }
    }

    /**
     * Execute Mojo kernel binary
     */
    async executeKernel(kernelPath, midiNotes, durations, options = {}) {
        return new Promise((resolve, reject) => {
            const args = [
                kernelPath,
                '--midi-notes',
                JSON.stringify(midiNotes),
                '--durations',
                JSON.stringify(durations),
                '--sample-rate',
                options.sample_rate || 44100,
                '--tempo',
                options.tempo_bpm || 120,
            ];

            if (options.play_style) {
                args.push('--style', options.play_style);
            }

            const proc = spawn(kernelPath, args, {
                timeout: 10000,
            });

            let stdout = Buffer.alloc(0);
            let stderr = '';

            proc.stdout.on('data', (data) => {
                stdout = Buffer.concat([stdout, data]);
            });

            proc.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            proc.on('close', (code) => {
                if (code === 0) {
                    resolve(stdout);
                } else {
                    reject(new Error(`Kernel execution failed: ${stderr}`));
                }
            });

            proc.on('error', reject);
        });
    }

    /**
     * Execute Mojo command
     */
    _executeMojo(args) {
        return new Promise((resolve, reject) => {
            const proc = spawn(this.mojoPath, args, {
                timeout: 60000,
            });

            let stdout = '';
            let stderr = '';

            proc.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            proc.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            proc.on('close', (code) => {
                if (code === 0) {
                    resolve(stdout);
                } else {
                    reject(new Error(`Mojo failed: ${stderr}`));
                }
            });

            proc.on('error', reject);
        });
    }

    /**
     * Render notes with a compiled kernel function, or the JavaScript synth.
     * A Mojo binary path is not used: this project does not ship Mojo audio kernels.
     */
    async synthesize(instrument, midiNotes, durations, options = {}) {
        const compiled =
            instrument === 'guitar'
                ? await this.compileGuitarKernel()
                : await this.compileViotinKernel();
        if (typeof compiled === 'function') {
            return compiled(midiNotes, durations, options);
        }
        console.warn('JavaScript synth is rendering lesson audio.');
        const fallback =
            instrument === 'guitar'
                ? this._getFallbackGuitarKernel()
                : this._getFallbackViotinKernel();
        return fallback(midiNotes, durations, options);
    }

    /**
     * Fallback: JavaScript viotin synthesis when Mojo unavailable
     */
    _getFallbackViotinKernel() {
        console.log('Using fallback viotin synthesis (JavaScript)');
        return async (midiNotes, durations, options = {}) => {
            const sampleRate = options.sample_rate || 44100;
            const totalSamples =
                durations.reduce((a, b) => a + b, 0) * (sampleRate / 1000);

            let samples = new Float32Array(totalSamples);
            let sampleIndex = 0;

            for (let i = 0; i < midiNotes.length; i++) {
                const freq = this._midiToFrequency(midiNotes[i]);
                const durationMs = durations[i];
                const numSamples = Math.ceil((durationMs / 1000) * sampleRate);

                // Viotin: add harmonics
                for (let s = 0; s < numSamples; s++) {
                    let sample = 0;
                    const t = s / sampleRate;

                    // Harmonic series (typical viotin timbre)
                    for (let h = 0; h < 8; h++) {
                        const harmonic = h + 1;
                        const amplitude = 1.0 / harmonic;
                        sample +=
                            amplitude *
                            Math.sin(2 * Math.PI * freq * harmonic * t);
                    }

                    // Normalize and fade
                    sample *= 0.15 / 8;
                    const fadeOut = Math.max(0, 1 - s / (0.1 * sampleRate));
                    samples[sampleIndex++] = sample * fadeOut;
                }
            }

            return this._floatArrayToWav(samples, sampleRate);
        };
    }

    /**
     * Fallback: JavaScript guitar synthesis when Mojo unavailable
     */
    _getFallbackGuitarKernel() {
        console.log('Using fallback guitar synthesis (JavaScript)');
        return async (midiNotes, durations, options = {}) => {
            const sampleRate = options.sample_rate || 44100;
            const totalSamples =
                durations.reduce((a, b) => a + b, 0) * (sampleRate / 1000);
            const isDistorted = options.play_style === 'distortion';

            let samples = new Float32Array(totalSamples);
            let sampleIndex = 0;

            for (let i = 0; i < midiNotes.length; i++) {
                const freq = this._midiToFrequency(midiNotes[i]);
                const durationMs = durations[i];
                const numSamples = Math.ceil((durationMs / 1000) * sampleRate);

                let amplitude = 0.4;
                const decayFactor = 0.998;

                for (let s = 0; s < numSamples; s++) {
                    const t = s / sampleRate;
                    let sample = amplitude * Math.sin(2 * Math.PI * freq * t);

                    // Add brightness
                    sample +=
                        0.3 * amplitude * Math.sin(4 * Math.PI * freq * t);

                    // Soft clipping for distortion
                    if (isDistorted) {
                        sample =
                            sample > 1.5 ? 1.0 : sample < -1.5 ? -1.0 : sample;
                    }

                    samples[sampleIndex++] = sample;
                    amplitude *= decayFactor;
                }
            }

            return this._floatArrayToWav(samples, sampleRate);
        };
    }

    _midiToFrequency(midiNote) {
        // A4 (MIDI 69) = 440 Hz
        return 440 * Math.pow(2, (midiNote - 69) / 12);
    }

    _floatArrayToWav(floatArray, sampleRate) {
        const wavLength = 44 + floatArray.length * 2;
        const wav = new ArrayBuffer(wavLength);
        const view = new DataView(wav);

        // RIFF header
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };

        writeString(0, 'RIFF');
        view.setUint32(4, 36 + floatArray.length * 2, true);
        writeString(8, 'WAVE');

        // fmt sub-chunk
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true); // PCM
        view.setUint16(22, 1, true); // Mono
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true); // Block align
        view.setUint16(34, 16, true); // Bits per sample

        // data sub-chunk
        writeString(36, 'data');
        view.setUint32(40, floatArray.length * 2, true);

        // Convert float32 to int16
        let index = 44;
        for (let i = 0; i < floatArray.length; i++) {
            const s = Math.max(-1, Math.min(1, floatArray[i]));
            view.setInt16(index, s < 0 ? s * 0x8000 : s * 0x7fff, true);
            index += 2;
        }

        return Buffer.from(wav);
    }
}

module.exports = { MojoAudioKernel };
