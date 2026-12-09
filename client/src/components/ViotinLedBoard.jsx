import {
    DEVICE_STRING_NAMES,
    distanceFromNutMm,
} from '../viotin/fingerboard.js';

const SPAN = distanceFromNutMm(24);
const TICKS = [0, 5, 7, 12, 19, 24];

function fromNut(semitone) {
    return `calc(42px + ${(distanceFromNutMm(semitone) / SPAN) * 78}%)`;
}

export default function ViotinLedBoard({ preview }) {
    return (
        <div className="viotin-board" aria-label="Fingerboard LED preview">
            <div className="viotin-board-nut" />
            {DEVICE_STRING_NAMES.map((name, index) => (
                <div
                    key={name}
                    className="viotin-board-string"
                    style={{ left: `${12 + index * 25}%` }}
                >
                    <span>{name}</span>
                </div>
            ))}
            {TICKS.map((semitone) => (
                <div
                    key={semitone}
                    className="viotin-board-tick"
                    style={{ top: fromNut(semitone) }}
                />
            ))}
            {preview && (
                <div
                    className={`viotin-board-led is-${preview.name}`}
                    style={{
                        left: `${12 + preview.stringIndex * 25}%`,
                        top: fromNut(preview.semitone),
                        background: `rgb(${preview.r}, ${preview.g}, ${preview.b})`,
                    }}
                    aria-label={`${preview.note || 'note'} ${preview.name} on ${DEVICE_STRING_NAMES[preview.stringIndex] || 'string'}`}
                />
            )}
        </div>
    );
}
