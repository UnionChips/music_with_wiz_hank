import React from 'react';
import { resolveFingerData } from './MusicScoreDisplay';

const STRINGS = ['E', 'A', 'D', 'G'];
const STRING_COLORS = {
  E: '#e8d5a3',
  A: '#d4c494',
  D: '#c4b484',
  G: '#b4a474',
};

// First-position tape spacings: natural tapes at semitones 0, 1, 3, 5, 7
// Fractional positions for half-fingers (sharps/flats between tapes)
const FIRST_POS_FRAC = {
  0: 0,        // Open (nut)
  1: 1 / 7,    // Tape 1
  2: 3 / 7,    // Tape 2
  3: 5 / 7,    // Tape 3
  4: 1,        // Tape 4 (end of first position)
};

// Convert fractions to percentages (0-100)
const FINGER_POSITIONS = Object.fromEntries(
  Object.entries(FIRST_POS_FRAC).map(([k, v]) => [k, v * 100])
);

export default function FingerPositionDisplay({
  activeFinger = null,
  showLabels = true,
  position = '1st',
}) {
  const boardHeight = 280;
  const pulseStyle = "@keyframes fingerBoardPulse { 0% { transform: translate(-50%, -50%) scale(0.3); opacity: 0; } 50% { transform: translate(-50%, -50%) scale(1.3); opacity: 1; } 100% { transform: translate(-50%, -50%) scale(1); opacity: 1; } }";

  return (
    <div
      className="position-relative rounded-4 overflow-hidden"
      style={{
        width: '100%',
        maxWidth: '220px',
        height: boardHeight + 'px',
        background: 'linear-gradient(180deg, #2d5016 0%, #1a3009 100%)',
        border: '3px solid #5a3d1a',
        boxShadow: 'inset 0 0 30px rgba(0,0,0,0.5), 0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      {/* Header */}
      <div
        className="position-absolute top-0 start-0 w-100 text-center py-1"
        style={{
          background: 'rgba(0,0,0,0.35)',
          zIndex: 10,
        }}
      >
        <span
          className="fw-bold"
          style={{
            color: '#d4af37',
            fontSize: '11px',
            fontFamily: "'Fredoka', sans-serif",
            letterSpacing: '0.08em',
          }}
        >
          {position} POSITION
        </span>
      </div>

      {/* String Labels */}
      <div
        className="position-absolute w-100 d-flex justify-content-around"
        style={{ top: '28px', zIndex: 5 }}
      >
        {STRINGS.map((str) => (
          <span
            key={str}
            className="fw-bold"
            style={{
              color: STRING_COLORS[str],
              fontSize: '12px',
              fontFamily: "'Fredoka', sans-serif",
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            {str}
          </span>
        ))}
      </div>

      {/* Fingerboard Grid */}
      <div className="position-absolute w-100 h-100" style={{ top: 0, left: 0 }}>
        {[1, 2, 3, 4].map((finger) => (
          <div
            key={'fret-' + finger}
            className="position-absolute w-100"
            style={{
              top: FINGER_POSITIONS[finger] + '%',
              height: '2px',
              background: 'rgba(255,255,255,0.15)',
            }}
          />
        ))}

        {STRINGS.map((str, idx) => (
          <div
            key={'string-' + str}
            className="position-absolute h-100"
            style={{
              left: (20 + idx * 20) + '%',
              top: 0,
              width: '2px',
              background: STRING_COLORS[str],
              opacity: 0.6,
              boxShadow: '0 0 4px rgba(232,213,163,0.3)',
            }}
          />
        ))}
      </div>

      {/* Finger Number Labels */}
      {showLabels &&
        [0, 1, 2, 3, 4].map((finger) => (
          <div
            key={'label-' + finger}
            className="position-absolute start-0 px-1 fw-bold"
            style={{
              top: FINGER_POSITIONS[finger] + '%',
              transform: 'translateY(-50%)',
              color: 'rgba(255,255,255,0.4)',
              fontSize: '10px',
              fontFamily: "'Fredoka', sans-serif",
            }}
          >
            {finger === 0 ? 'O' : finger}
          </div>
        ))}

      {/* ACTIVE FINGER INDICATOR */}
      {activeFinger && activeFinger.stringIdx !== -1 && (
        <div
          className="position-absolute d-flex align-items-center justify-content-center"
          style={{
            left: (20 + activeFinger.stringIdx * 20) + '%',
            top: FINGER_POSITIONS[activeFinger.finger] + '%',
            transform: 'translate(-50%, -50%)',
            zIndex: 20,
            animation: 'fingerBoardPulse 0.3s ease-out',
          }}
        >
          <div
            style={{
              width: '39px',
              height: '39px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #ffd700 0%, #d4af37 60%, transparent 70%)',
              boxShadow: '0 0 20px #ffd700, 0 0 40px rgba(212,175,55,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              className="fw-bold"
              style={{
                color: '#1c1613',
                fontSize: '14px',
                fontFamily: "'Fredoka', sans-serif",
              }}
            >
              {activeFinger.finger === 0 ? 'O' : activeFinger.finger}
            </span>
          </div>
        </div>
      )}

      {/* Waiting text */}
      {!activeFinger && (
        <div
          className="position-absolute w-100 text-center"
          style={{
            bottom: '12px',
            color: 'rgba(212,175,55,0.5)',
            fontSize: '10px',
            fontFamily: "'Fredoka', sans-serif",
            fontStyle: 'italic',
          }}
        >
          Waiting for next note...
        </div>
      )}

      <style>{pulseStyle}</style>
    </div>
  );
}
