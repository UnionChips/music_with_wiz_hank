// YIN pitch detector (de Cheveigné & Kawahara), same decisions as
// firmware/viotin-esp32/src/yin.c. Violin range is G3 (~196 Hz) through
// E7 (~2637 Hz).

export const YIN_THRESHOLD = 0.12;
export const MIN_FREQUENCY_HZ = 175;
export const MAX_FREQUENCY_HZ = 2900;
export const MIN_CONFIDENCE = 0.8;
export const SILENCE_RMS = 0.008;

export function detectPitch(samples, sampleRate, options = {}) {
    const threshold = options.threshold ?? YIN_THRESHOLD;
    const minFrequency = options.minFrequency ?? MIN_FREQUENCY_HZ;
    const maxFrequency = options.maxFrequency ?? MAX_FREQUENCY_HZ;
    const minConfidence = options.minConfidence ?? MIN_CONFIDENCE;
    const silenceRms = options.silenceRms ?? SILENCE_RMS;
    const length = samples.length;
    const half = Math.floor(length / 2);
    if (half < 16 || !(sampleRate > 0)) {
        return { frequencyHz: 0, confidence: 0, valid: false };
    }

    let mean = 0;
    for (let i = 0; i < length; i += 1) mean += samples[i];
    mean /= length;
    let energy = 0;
    for (let i = 0; i < length; i += 1) {
        const centered = samples[i] - mean;
        energy += centered * centered;
    }
    const rms = Math.sqrt(energy / length);
    if (rms < silenceRms) {
        return { frequencyHz: 0, confidence: 0, valid: false };
    }

    let tauMin = Math.floor(sampleRate / maxFrequency);
    if (tauMin < 2) tauMin = 2;
    let tauMax = Math.ceil(sampleRate / minFrequency);
    if (tauMax > half - 2) tauMax = half - 2;
    if (tauMax > 511) tauMax = 511;
    if (tauMax <= tauMin + 1) {
        return { frequencyHz: 0, confidence: 0, valid: false };
    }

    const diff = new Float64Array(tauMax + 1);
    for (let tau = 1; tau <= tauMax; tau += 1) {
        let sum = 0;
        for (let i = 0; i < half; i += 1) {
            const delta = samples[i] - samples[i + tau];
            sum += delta * delta;
        }
        diff[tau] = sum;
    }

    const cmnd = new Float64Array(tauMax + 1);
    cmnd[0] = 1;
    let running = 0;
    for (let tau = 1; tau <= tauMax; tau += 1) {
        running += diff[tau];
        cmnd[tau] = running === 0 ? 1 : (diff[tau] * tau) / running;
    }

    let tau = -1;
    for (let t = tauMin; t < tauMax; t += 1) {
        if (cmnd[t] < threshold && cmnd[t] <= cmnd[t + 1]) {
            tau = t;
            while (tau + 1 < tauMax && cmnd[tau + 1] < cmnd[tau]) tau += 1;
            break;
        }
    }
    if (tau < 0) {
        let best = tauMin;
        for (let t = tauMin + 1; t < tauMax; t += 1) {
            if (cmnd[t] < cmnd[best]) best = t;
        }
        if (cmnd[best] < 0.5) tau = best;
    }
    if (tau < 2) {
        return { frequencyHz: 0, confidence: 0, valid: false };
    }

    const s0 = diff[tau - 1];
    const s1 = diff[tau];
    const s2 = diff[tau + 1];
    const denom = s0 - 2 * s1 + s2;
    const refined = denom === 0 ? tau : tau + (s0 - s2) / (2 * denom);
    const period = refined > 0 ? refined : tau;
    const frequencyHz = sampleRate / period;
    let confidence = 1 - cmnd[tau];
    if (confidence < 0) confidence = 0;
    if (confidence > 1) confidence = 1;
    const valid =
        confidence >= minConfidence &&
        frequencyHz >= minFrequency &&
        frequencyHz <= maxFrequency;
    return { frequencyHz, confidence, valid };
}

export function sineWave(frequencyHz, sampleRate, length, amplitude = 0.6) {
    const out = new Float32Array(length);
    for (let i = 0; i < length; i += 1) {
        out[i] =
            amplitude * Math.sin((2 * Math.PI * frequencyHz * i) / sampleRate);
    }
    return out;
}

export function sawWave(frequencyHz, sampleRate, length, amplitude = 0.6) {
    const out = new Float32Array(length);
    for (let i = 0; i < length; i += 1) {
        const phase = (frequencyHz * i) / sampleRate;
        const wrapped = phase - Math.floor(phase);
        out[i] = amplitude * (2 * wrapped - 1);
    }
    return out;
}
