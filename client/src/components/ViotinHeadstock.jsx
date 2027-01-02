import { useEffect, useState } from 'react';
import {
    SMOKY_GOLD_NOTE,
    SMOKY_GOLD_NOTE_STILL,
    SMOKY_GREEN_ORB,
    SMOKY_GREEN_ORB_STILL,
    prefersReducedMotion,
    smokeSrc,
} from '../songs/smokeAssets';
import { SMOKE_CROSSFADE_MS } from '../songs/hankTalking';

const ORB_SIZE = '45%';
// Board is 220px. The headstock drawing meets the nut across this span of the viewBox.
const BOARD_WIDTH = 220;
const VIEW_W = 288;
const HEAD_SCALE_X = 1.2;
const nutX = (x) => (x - 120) * HEAD_SCALE_X + 144;
const NUT_SPAN = nutX(174) - nutX(66);
const HEADSTOCK_WIDTH = BOARD_WIDTH * VIEW_W / NUT_SPAN;
const FONT_SCALE = HEADSTOCK_WIDTH / VIEW_W;

export default function ViotinHeadstock({ hankTalking = false, liveNoteName = '' }) {
    const [reduced, setReduced] = useState(() => prefersReducedMotion());

    useEffect(() => {
        if (!window.matchMedia) return undefined;
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    const greenSrc = smokeSrc(SMOKY_GREEN_ORB, SMOKY_GREEN_ORB_STILL, reduced);
    const goldSrc = smokeSrc(SMOKY_GOLD_NOTE, SMOKY_GOLD_NOTE_STILL, reduced);
    const fade = `${SMOKE_CROSSFADE_MS}ms ease`;
    const noteLabel = String(liveNoteName || '').replace(/[0-9]/g, '');
    const noteMatch = noteLabel.match(/^([A-G])([#b])?$/);
    const noteLetter = noteMatch ? noteMatch[1] : noteLabel;
    const noteAccidental = noteMatch ? noteMatch[2] || '' : '';
    // Letter color contrasts with the smoke: green on the gold orb, gold on the green orb.
    const orbInk = hankTalking
        ? {
            color: '#228B22',
            WebkitTextStroke: '3px #e8ffe8',
            paintOrder: 'stroke fill',
            textShadow: '0 0 6px #e8ffe8, 0 0 14px rgba(232, 255, 232, 0.9), 0 1px 0 #e8ffe8',
            transition: `color ${fade}, -webkit-text-stroke ${fade}, text-shadow ${fade}`,
        }
        : {
            color: '#eab308',
            WebkitTextStroke: '3px #fef08a',
            paintOrder: 'stroke fill',
            textShadow: '0 0 6px #fef08a, 0 0 14px rgba(254, 240, 138, 0.9), 0 1px 0 #fef08a',
            transition: `color ${fade}, -webkit-text-stroke ${fade}, text-shadow ${fade}`,
        };

    const orbImage = {
        position: 'absolute',
        left: '27.5%',
        top: '11.63%',
        width: '45%',
        height: 'auto',
        aspectRatio: '1 / 1',
        borderRadius: '50%',
        objectFit: 'cover',
        clipPath: 'circle(50%)',
        pointerEvents: 'none',
    };

    return (
        <div
            data-testid="viotin-headstock"
            data-orb-smoke={hankTalking ? 'gold' : 'green'}
            data-nut-width={BOARD_WIDTH}
            style={{
                position: 'relative',
                width: `min(${HEADSTOCK_WIDTH}px, 86vw)`,
                aspectRatio: '288 / 325',
                marginBottom: '6px',
                flex: '0 0 auto',
            }}
        >
            <svg
                viewBox="0 0 288 325"
                width="100%"
                height="100%"
                aria-hidden="true"
                style={{ display: 'block', overflow: 'visible' }}
            >
                <defs>
                    <linearGradient id="viotinHeadBody" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#27272a" />
                        <stop offset="1" stopColor="#09090b" />
                    </linearGradient>
                    <linearGradient id="viotinClaw" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#3f3f46" />
                        <stop offset="1" stopColor="#18181b" />
                    </linearGradient>
                    <filter id="viotinOrbGlow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation="5" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Head, tuners, and claw are 20% wider. The orb stays the same size. */}
                <g transform="translate(144 0) scale(1.2 1) translate(-120 0)">
                {/* Flat black headstock, scaled up under the larger orb. */}
                <path
                    d="M78 132 C78 120 88 114 102 114 L138 114 C152 114 162 120 162 132 L174 325 L66 325 L66 236 Z"
                    fill="url(#viotinHeadBody)"
                    stroke="#3f3f46"
                    strokeWidth="2.5"
                />
                <path
                    d="M90 140 L150 140 L162 293 L78 293 Z"
                    fill="#111113"
                    opacity="0.9"
                />

                {/* Four black side-mounted tuner knobs. */}
                {[
                    [34, 198],
                    [34, 262],
                    [206, 198],
                    [206, 262],
                ].map(([cx, cy]) => (
                    <g key={`${cx}-${cy}`}>
                        <rect
                            x={cx < 120 ? 52 : 164}
                            y={cy - 4}
                            width="24"
                            height="8"
                            rx="3"
                            fill="#18181b"
                        />
                        <circle cx={cx} cy={cy} r="15" fill="#09090b" stroke="#3f3f46" strokeWidth="2" />
                        <circle cx={cx} cy={cy} r="9" fill="#18181b" stroke="#52525b" strokeWidth="1.2" />
                        <circle cx={cx} cy={cy} r="2.6" fill="#27272a" />
                    </g>
                ))}

                {/* Dragon claw rising from the headstock to hold the larger orb. */}
                <g transform="translate(0 32.5)">
                <path
                    d="M86 148 C58 132 52 92 74 62 C64 88 72 112 92 124 Z"
                    fill="url(#viotinClaw)"
                    stroke="#52525b"
                    strokeWidth="1.4"
                />
                <path
                    d="M154 148 C182 132 188 92 166 62 C176 88 168 112 148 124 Z"
                    fill="url(#viotinClaw)"
                    stroke="#52525b"
                    strokeWidth="1.4"
                />
                <path
                    d="M98 118 C90 86 104 48 120 36 C110 62 110 86 116 108 Z"
                    fill="#27272a"
                    stroke="#71717a"
                    strokeWidth="1.3"
                />
                <path
                    d="M142 118 C150 86 136 48 120 36 C130 62 130 86 124 108 Z"
                    fill="#27272a"
                    stroke="#71717a"
                    strokeWidth="1.3"
                />
                <path d="M72 68 L58 42 L82 62 Z" fill="#3f3f46" />
                <path d="M168 68 L182 42 L158 62 Z" fill="#3f3f46" />
                <path d="M120 38 L120 12 L132 36 Z" fill="#52525b" />
                </g>
                </g>

                {/* Halo crossfades from teal to gold while Hank is talking. */}
                <circle
                    cx="144"
                    cy="102.5"
                    r="79.2"
                    fill="rgba(45, 212, 191, 0.28)"
                    filter="url(#viotinOrbGlow)"
                    opacity={hankTalking ? 0 : 1}
                    style={{ transition: `opacity ${fade}` }}
                />
                <circle
                    cx="144"
                    cy="102.5"
                    r="79.2"
                    fill="rgba(234, 179, 8, 0.34)"
                    filter="url(#viotinOrbGlow)"
                    opacity={hankTalking ? 1 : 0}
                    style={{ transition: `opacity ${fade}` }}
                />
                <circle
                    cx="144"
                    cy="102.5"
                    r="64.8"
                    fill={hankTalking ? '#3f2a08' : '#042f2e'}
                    stroke={hankTalking ? '#fde68a' : '#5eead4'}
                    strokeWidth="2.5"
                    style={{ transition: `fill ${fade}, stroke ${fade}` }}
                />
            </svg>

            <img
                data-testid="dragon-orb"
                alt=""
                src={greenSrc}
                style={{
                    ...orbImage,
                    boxShadow: hankTalking
                        ? '0 0 22px 8px rgba(234, 179, 8, 0.7)'
                        : '0 0 22px 8px rgba(45, 212, 191, 0.55)',
                    opacity: hankTalking ? 0 : 1,
                    transition: `opacity ${fade}, box-shadow ${fade}`,
                }}
            />
            <img
                data-testid="dragon-orb-gold"
                alt=""
                src={goldSrc}
                style={{
                    ...orbImage,
                    filter: 'brightness(1.3) saturate(1.2)',
                    boxShadow: '0 0 22px 8px rgba(234, 179, 8, 0.7)',
                    opacity: hankTalking ? 1 : 0,
                    transition: `opacity ${fade}`,
                }}
            />
            {noteLabel && (
                <div
                    data-testid="orb-note-name"
                    aria-live="polite"
                    aria-label={`Live note ${noteLabel}`}
                    style={{
                        position: 'absolute',
                        left: '50%',
                        top: '31.5%',
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1,
                        pointerEvents: 'none',
                        zIndex: 3,
                        ...orbInk,
                    }}
                >
                    <span
                        style={{
                            fontFamily: '"New Rocker", serif',
                            fontSize: `${(noteAccidental ? 48 : 58) * FONT_SCALE}px`,
                            fontWeight: 400,
                        }}
                    >
                        {noteLetter}
                    </span>
                    {noteAccidental && (
                        <span
                            data-testid="orb-note-accidental"
                            style={{
                                fontFamily: '"New Rocker", serif',
                                fontSize: `${38 * FONT_SCALE}px`,
                                fontWeight: 400,
                                marginLeft: '1px',
                            }}
                        >
                            {noteAccidental}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
