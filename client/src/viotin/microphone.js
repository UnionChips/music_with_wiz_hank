import { detectPitch } from './pitch.js';
import { readingFromDetection } from './reading.js';

export async function startMicrophone({ onPitch }) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!navigator.mediaDevices?.getUserMedia || !AudioContextClass) {
        throw new Error(
            'This browser cannot use the microphone from the page. Demo mode still works.',
        );
    }
    const audio = new AudioContextClass();
    const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
        },
    });
    if (audio.state === 'suspended') await audio.resume();
    const source = audio.createMediaStreamSource(stream);
    const analyser = audio.createAnalyser();
    analyser.fftSize = 4096;
    source.connect(analyser);
    const buffer = new Float32Array(analyser.fftSize);
    let sequence = 0;
    const timer = window.setInterval(() => {
        analyser.getFloatTimeDomainData(buffer);
        onPitch(
            readingFromDetection(
                detectPitch(buffer, audio.sampleRate),
                sequence,
            ),
        );
        sequence = (sequence + 1) & 0xffff;
    }, 80);

    return {
        kind: 'microphone',
        name: 'This computer’s microphone',
        info: {
            firmware: 'microphone',
            batteryPercent: 255,
            batteryMv: 0,
            stringCount: 4,
            semitonesPerString: 25,
            stringLengthMm: 328,
            ledOrder: 0,
            ledCount: 100,
        },
        async writeLed() {},
        disconnect() {
            window.clearInterval(timer);
            stream.getTracks().forEach((track) => track.stop());
            source.disconnect();
            audio.close();
        },
    };
}
