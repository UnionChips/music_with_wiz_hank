import { noteToFreq } from '../audio/noteToFreq.js';
import { MODE_NAME, decodeLedCommand } from './protocol.js';
import { readingFromHz } from './reading.js';

const DEMO_INFO = {
    firmware: '0.1.0-demo',
    batteryPercent: 255,
    batteryMv: 0,
    stringCount: 4,
    semitonesPerString: 25,
    stringLengthMm: 328,
    ledOrder: 0,
    ledCount: 100,
};

export function startMock({ onPitch, note = 'A4', cents = 12 }) {
    const state = { note, cents, wander: false };
    let sequence = 0;
    const tick = () => {
        const offset = state.wander
            ? Math.round(Math.sin(Date.now() / 650) * 20)
            : state.cents;
        const hz = noteToFreq(state.note) * 2 ** (offset / 1200);
        onPitch(readingFromHz(hz, { confidence: 0.96, sequence }));
        sequence = (sequence + 1) & 0xffff;
    };
    const timer = setInterval(tick, 80);
    return {
        kind: 'mock',
        name: "Hank's Viotin (demo)",
        info: { ...DEMO_INFO },
        async writeLed(bytes) {
            const cmd = decodeLedCommand(bytes);
            state.mode = cmd ? MODE_NAME[cmd.mode] || 'off' : 'off';
            state.target = cmd;
        },
        setNote(next) {
            state.note = next;
        },
        setCents(next) {
            state.cents = next;
            state.wander = false;
        },
        setWander(on) {
            state.wander = Boolean(on);
        },
        getDemo() {
            return {
                note: state.note,
                cents: state.cents,
                wander: state.wander,
            };
        },
        emit: tick,
        disconnect() {
            clearInterval(timer);
        },
    };
}
