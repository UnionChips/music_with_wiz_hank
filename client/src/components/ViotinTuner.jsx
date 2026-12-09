import { useEffect, useRef } from 'react';
import ConnectViotin from './ConnectViotin.jsx';
import ViotinLedBoard from './ViotinLedBoard.jsx';
import { useViotin } from '../viotin/useViotin.js';
import './ViotinTuner.scss';

const DEMO_NOTES = [
    'G3',
    'A3',
    'C4',
    'D4',
    'A4',
    'E5',
    'C5',
    'F#5',
    'A5',
    'E6',
    'E7',
];
const LESSON_NOTES = ['G3', 'D4', 'A4', 'B4', 'C5', 'E5', 'F#5', 'A5', 'E7'];

function Needle({ cents, color }) {
    const clamped = Math.max(-50, Math.min(50, cents || 0));
    const angle = clamped * 0.8;
    return (
        <svg
            className="viotin-needle"
            viewBox="0 0 400 210"
            role="img"
            aria-label={`Needle ${clamped} cents`}
        >
            <path
                d="M40 170 A160 160 0 0 1 360 170"
                fill="none"
                stroke="#334155"
                strokeWidth="16"
                strokeLinecap="round"
            />
            <path
                d="M191 12 A160 160 0 0 1 209 12"
                fill="none"
                stroke="#4ade80"
                strokeWidth="16"
                strokeLinecap="round"
            />
            <g transform={`rotate(${angle} 200 170)`}>
                <line
                    x1="200"
                    y1="170"
                    x2="200"
                    y2="42"
                    stroke={color}
                    strokeWidth="6"
                    strokeLinecap="round"
                />
                <circle cx="200" cy="170" r="10" fill={color} />
            </g>
            <text
                x="28"
                y="198"
                fill="#fca5a5"
                fontSize="16"
                fontFamily="Fredoka, sans-serif"
            >
                −50
            </text>
            <text
                x="176"
                y="198"
                fill="#86efac"
                fontSize="16"
                fontFamily="Fredoka, sans-serif"
            >
                in tune
            </text>
            <text
                x="330"
                y="198"
                fill="#93c5fd"
                fontSize="16"
                fontFamily="Fredoka, sans-serif"
            >
                +50
            </text>
        </svg>
    );
}

function Strobe({ cents, inTune }) {
    const bands = useRef(null);
    const offset = useRef(0);
    const centsRef = useRef(cents);
    const inTuneRef = useRef(inTune);
    centsRef.current = cents;
    inTuneRef.current = inTune;
    useEffect(() => {
        let frame = 0;
        let last = performance.now();
        const tick = (now) => {
            const dt = (now - last) / 1000;
            last = now;
            const speed = inTuneRef.current ? 0 : centsRef.current * 14;
            offset.current = (offset.current + speed * dt) % 22;
            if (bands.current) {
                bands.current.style.transform = `translateY(${offset.current}px)`;
            }
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, []);
    const kind = !Number.isFinite(cents)
        ? ''
        : inTune
          ? 'is-in-tune'
          : cents > 0
            ? 'is-sharp'
            : cents < 0
              ? 'is-flat'
              : '';
    return (
        <div className={`viotin-strobe ${kind}`} aria-hidden="true">
            <div className="viotin-strobe-bands" ref={bands} />
        </div>
    );
}

export default function ViotinTuner({ onBack, autoDemo = false }) {
    const viotin = useViotin();
    const startDemoRef = useRef(viotin.startDemo);
    const setModeRef = useRef(viotin.setMode);
    startDemoRef.current = viotin.startDemo;
    setModeRef.current = viotin.setMode;
    useEffect(() => {
        if (autoDemo) {
            startDemoRef.current();
            return undefined;
        }
        setModeRef.current('tune');
        return undefined;
    }, [autoDemo]);

    const pitch = viotin.pitch;
    const cents = pitch?.valid ? pitch.cents : 0;
    const colorName = viotin.preview?.name;
    const needleColor =
        colorName === 'green'
            ? '#4ade80'
            : colorName === 'red'
              ? '#f87171'
              : colorName === 'blue'
                ? '#60a5fa'
                : '#e5e7eb';
    const hz = pitch?.valid ? `${pitch.frequencyHz.toFixed(1)} Hz` : '— Hz';
    const centLabel = pitch?.valid
        ? `${pitch.cents > 0 ? '+' : ''}${pitch.cents} cents`
        : 'play a note';
    const lessonNote = viotin.target?.pitch || 'D4';

    return (
        <div className="viotin-tuner">
            <div className="viotin-tuner-top">
                <div>
                    <h1>Hank&apos;s Viotin</h1>
                    <p className="viotin-tuner-lead">
                        Tuner, fingerboard lights, and the lesson note.
                    </p>
                </div>
                <button type="button" className="viotin-back" onClick={onBack}>
                    Back to songs
                </button>
            </div>
            <ConnectViotin />
            <div className="viotin-face" style={{ marginTop: 16 }}>
                <section className="viotin-meter" aria-label="Tuner">
                    <p
                        className={`viotin-note${colorName ? ` is-${colorName}` : ''}`}
                        aria-live="polite"
                    >
                        {pitch?.valid ? pitch.note : '—'}
                    </p>
                    <Needle
                        cents={pitch?.valid ? cents : 0}
                        color={needleColor}
                    />
                    <Strobe
                        cents={pitch?.valid ? cents : 0}
                        inTune={Boolean(pitch?.inTune)}
                    />
                    <p className="viotin-readout">
                        {hz} · {centLabel}
                        {pitch?.valid
                            ? ` · confidence ${pitch.confidence}`
                            : ''}
                    </p>
                </section>
                <aside className="viotin-side">
                    <div style={{ fontWeight: 800, color: '#f5e6b8' }}>
                        Fingerboard lights
                    </div>
                    <p className="viotin-readout" style={{ textAlign: 'left' }}>
                        {viotin.mode === 'lesson'
                            ? `Lesson target ${viotin.target?.pitch || 'not set'}.`
                            : viotin.mode === 'tune'
                              ? 'Tuner mode lights the note you play.'
                              : 'Lights are off.'}{' '}
                        Green is within 5 cents. Red is flat. Blue is sharp.
                    </p>
                    <ViotinLedBoard preview={viotin.preview} />
                </aside>
            </div>
            <div className="viotin-modes">
                <button
                    type="button"
                    className={`viotin-mode${viotin.mode === 'tune' ? ' is-on' : ''}`}
                    onClick={() => viotin.setMode('tune')}
                >
                    Tuner
                </button>
                <button
                    type="button"
                    className={`viotin-mode${viotin.mode === 'lesson' ? ' is-on' : ''}`}
                    onClick={() => {
                        viotin.setLessonTarget({ pitch: lessonNote });
                        viotin.setMode('lesson');
                    }}
                >
                    Lesson
                </button>
                <button
                    type="button"
                    className={`viotin-mode${viotin.mode === 'off' ? ' is-on' : ''}`}
                    onClick={() => viotin.setMode('off')}
                >
                    Lights off
                </button>
                <label>
                    Target
                    <select
                        aria-label="Lesson target note"
                        value={lessonNote}
                        onChange={(event) => {
                            viotin.setLessonTarget({
                                pitch: event.target.value,
                            });
                            if (viotin.mode !== 'lesson')
                                viotin.setMode('lesson');
                        }}
                        style={{
                            marginLeft: 8,
                            font: 'inherit',
                            padding: '6px 8px',
                        }}
                    >
                        {LESSON_NOTES.map((note) => (
                            <option key={note} value={note}>
                                {note}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            {viotin.source === 'mock' && (
                <div className="viotin-demo">
                    <label>
                        Demo note
                        <select
                            aria-label="Demo note"
                            value={viotin.demo.note}
                            onChange={(event) =>
                                viotin.setDemoNote(event.target.value)
                            }
                            style={{ font: 'inherit', padding: '6px 8px' }}
                        >
                            {DEMO_NOTES.map((note) => (
                                <option key={note} value={note}>
                                    {note}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Cents
                        <input
                            aria-label="Demo cents"
                            type="range"
                            min="-50"
                            max="50"
                            value={viotin.demo.wander ? 0 : viotin.demo.cents}
                            onChange={(event) =>
                                viotin.setDemoCents(Number(event.target.value))
                            }
                        />
                        <span>
                            {viotin.demo.wander
                                ? 'drifting'
                                : viotin.demo.cents}
                        </span>
                    </label>
                    <button
                        type="button"
                        className="viotin-mode"
                        onClick={() =>
                            viotin.setDemoWander(!viotin.demo.wander)
                        }
                    >
                        {viotin.demo.wander ? 'Hold the note' : 'Let it drift'}
                    </button>
                </div>
            )}
        </div>
    );
}
