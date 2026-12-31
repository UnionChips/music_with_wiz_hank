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

export default function ViotinHeadstock({ hankTalking = false }) {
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

    return (
        <div
            data-testid="viotin-headstock"
            data-orb-smoke={hankTalking ? 'gold' : 'green'}
            aria-hidden="true"
            style={{
                position: 'relative',
                width: '168px',
                height: '148px',
                marginBottom: '6px',
                flex: '0 0 auto',
            }}
        >
            <svg
                viewBox="0 0 168 148"
                width="168"
                height="148"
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
                        <feGaussianBlur stdDeviation="3.2" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Flat black headstock, wider at the nut. */}
                <path
                    d="M58 58 C58 50 64 46 74 46 L94 46 C104 46 110 50 110 58 L118 132 C118 140 112 144 104 144 L64 144 C56 144 50 140 50 132 Z"
                    fill="url(#viotinHeadBody)"
                    stroke="#3f3f46"
                    strokeWidth="2"
                />
                <path
                    d="M66 62 L102 62 L108 128 L60 128 Z"
                    fill="#111113"
                    opacity="0.9"
                />

                {/* Four black side-mounted tuner knobs. */}
                {[
                    [28, 78],
                    [28, 112],
                    [140, 78],
                    [140, 112],
                ].map(([cx, cy]) => (
                    <g key={`${cx}-${cy}`}>
                        <rect
                            x={cx < 84 ? 40 : 112}
                            y={cy - 3}
                            width="16"
                            height="6"
                            rx="2"
                            fill="#18181b"
                        />
                        <circle cx={cx} cy={cy} r="11" fill="#09090b" stroke="#3f3f46" strokeWidth="1.5" />
                        <circle cx={cx} cy={cy} r="6.5" fill="#18181b" stroke="#52525b" strokeWidth="1" />
                        <circle cx={cx} cy={cy} r="2" fill="#27272a" />
                    </g>
                ))}

                {/* Dragon claw rising from the headstock to hold the orb. */}
                <path
                    d="M62 70 C48 62 46 40 58 28 C52 40 56 52 66 58 Z"
                    fill="url(#viotinClaw)"
                    stroke="#52525b"
                    strokeWidth="1"
                />
                <path
                    d="M106 70 C120 62 122 40 110 28 C116 40 112 52 102 58 Z"
                    fill="url(#viotinClaw)"
                    stroke="#52525b"
                    strokeWidth="1"
                />
                <path
                    d="M70 52 C66 34 74 18 84 14 C78 26 78 38 82 48 Z"
                    fill="#27272a"
                    stroke="#71717a"
                    strokeWidth="1"
                />
                <path
                    d="M98 52 C102 34 94 18 84 14 C90 26 90 38 86 48 Z"
                    fill="#27272a"
                    stroke="#71717a"
                    strokeWidth="1"
                />
                <path d="M56 30 L50 18 L60 28 Z" fill="#3f3f46" />
                <path d="M112 30 L118 18 L108 28 Z" fill="#3f3f46" />
                <path d="M84 16 L84 4 L90 16 Z" fill="#52525b" />

                {/* Halo crossfades from teal to gold while Hank is talking. */}
                <circle
                    cx="84"
                    cy="40"
                    r="24"
                    fill="rgba(45, 212, 191, 0.28)"
                    filter="url(#viotinOrbGlow)"
                    opacity={hankTalking ? 0 : 1}
                    style={{ transition: `opacity ${fade}` }}
                />
                <circle
                    cx="84"
                    cy="40"
                    r="24"
                    fill="rgba(234, 179, 8, 0.34)"
                    filter="url(#viotinOrbGlow)"
                    opacity={hankTalking ? 1 : 0}
                    style={{ transition: `opacity ${fade}` }}
                />
                <circle
                    cx="84"
                    cy="40"
                    r="18"
                    fill={hankTalking ? '#3f2a08' : '#042f2e'}
                    stroke={hankTalking ? '#fde68a' : '#5eead4'}
                    strokeWidth="1.5"
                    style={{ transition: `fill ${fade}, stroke ${fade}` }}
                />
            </svg>

            <img
                data-testid="dragon-orb"
                alt=""
                src={greenSrc}
                style={{
                    position: 'absolute',
                    left: '66px',
                    top: '22px',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    clipPath: 'circle(50%)',
                    boxShadow: hankTalking
                        ? '0 0 14px 4px rgba(234, 179, 8, 0.7)'
                        : '0 0 14px 4px rgba(45, 212, 191, 0.55)',
                    opacity: hankTalking ? 0 : 1,
                    transition: `opacity ${fade}, box-shadow ${fade}`,
                    pointerEvents: 'none',
                }}
            />
            <img
                data-testid="dragon-orb-gold"
                alt=""
                src={goldSrc}
                style={{
                    position: 'absolute',
                    left: '66px',
                    top: '22px',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    clipPath: 'circle(50%)',
                    filter: 'brightness(1.3) saturate(1.2)',
                    boxShadow: '0 0 14px 4px rgba(234, 179, 8, 0.7)',
                    opacity: hankTalking ? 1 : 0,
                    transition: `opacity ${fade}`,
                    pointerEvents: 'none',
                }}
            />
        </div>
    );
}
