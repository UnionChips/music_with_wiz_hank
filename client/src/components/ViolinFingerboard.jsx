import React from 'react';

/**
 * First-position beginner board.
 *
 * Spacing uses the common whole–whole–half–whole pattern (semitones 0, 2, 4, 5, 7)
 * so the nut→1st gap is a full step (not crammed under the nut), and 2nd→3rd is closer.
 * White strips mimic beginner finger tapes.
 */
const BOARD_H = 280;
const NUT_H = 10;
const PLAYABLE_H = BOARD_H - NUT_H - 16; // leave a little shoulder at the bottom

// Cumulative fraction of first-position span (semitone steps / 7)
const FIRST_POS_FRAC = {
  0: 0,
  1: 2 / 7, // whole step from open
  2: 4 / 7,
  3: 5 / 7, // half step after 2nd
  4: 1,
};

function fingerY(finger) {
  const f = Number(finger);
  const frac = FIRST_POS_FRAC[f] ?? FIRST_POS_FRAC[0];
  // Open sits on the nut; fingers 1–4 measure from the nut edge downward
  if (f === 0) return NUT_H / 2;
  return NUT_H + frac * PLAYABLE_H;
}

const TAPE_FINGERS = [1, 2, 3, 4];
const TAPE_COLORS = {
  1: 'rgba(255, 255, 255, 0.92)',
  2: 'rgba(255, 255, 255, 0.88)',
  3: 'rgba(255, 255, 255, 0.88)',
  4: 'rgba(255, 255, 255, 0.9)',
};

export default function ViolinFingerboard({ activeNote, nextNote }) {
  const strings = ['E', 'A', 'D', 'G'];

  return (
    <div
      className="p-4 rounded-4 text-center text-white h-100 d-flex flex-column justify-content-center"
      style={{ background: '#1c1613', border: '1px solid #3c2f2f' }}
    >
      <h6
        className="mb-3 text-uppercase tracking-widest fw-bold"
        style={{ color: '#d4af37', fontSize: '12px' }}
      >
        Fingerboard Guide
      </h6>
      <p className="mb-3" style={{ color: '#8c7e78', fontSize: '11px', lineHeight: 1.3 }}>
        Beginner tapes · 1st position
      </p>

      <div className="d-flex justify-content-center align-items-start gap-2">
        {/* Finger labels (teacher-diagram style) */}
        <div
          className="position-relative"
          style={{ width: '52px', height: `${BOARD_H}px`, flexShrink: 0 }}
        >
          {TAPE_FINGERS.map((f) => (
            <span
              key={f}
              className="position-absolute end-0 translate-middle-y text-end pe-1"
              style={{
                top: `${fingerY(f)}px`,
                fontSize: '10px',
                color: '#a89a93',
                whiteSpace: 'nowrap',
                fontFamily: 'serif',
              }}
            >
              {f === 1 ? '1st' : f === 2 ? '2nd' : f === 3 ? '3rd' : '4th'}
            </span>
          ))}
        </div>

        {/* Neck */}
        <div
          className="position-relative"
          style={{
            width: '120px',
            height: `${BOARD_H}px`,
            backgroundColor: '#150d0a',
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px), linear-gradient(to right, #110907, #2c1a13, #3a2219, #2c1a13, #110907)',
            borderRadius: '4px 4px 12px 12px',
            borderLeft: '5px solid #0d0605',
            borderRight: '5px solid #0d0605',
            boxShadow: '0 12px 35px rgba(0,0,0,0.8), inset 0 0 20px rgba(0,0,0,0.9)',
            overflow: 'hidden',
          }}
        >
          {/* Ivory nut */}
          <div
            className="w-100 position-absolute top-0 start-0"
            style={{
              height: `${NUT_H}px`,
              background: 'linear-gradient(to bottom, #f4efe6, #dcd5c5)',
              boxShadow: '0 2px 5px rgba(0,0,0,0.5)',
              zIndex: 4,
            }}
          />

          {/* Beginner finger tapes (full-width strips under the strings) */}
          {TAPE_FINGERS.map((f) => (
            <div
              key={`tape-${f}`}
              className="position-absolute start-0 w-100"
              style={{
                top: `${fingerY(f)}px`,
                height: f === 3 ? '5px' : '6px', // 3rd sits close to 2nd — slightly thinner
                transform: 'translateY(-50%)',
                background: TAPE_COLORS[f],
                boxShadow: '0 1px 2px rgba(0,0,0,0.45)',
                borderRadius: '1px',
                zIndex: 1,
                opacity: 0.95,
              }}
              title={`${f === 1 ? '1st' : f === 2 ? '2nd' : f === 3 ? '3rd' : '4th'} finger tape`}
            />
          ))}

          {/* Strings */}
          <div
            className="d-flex justify-content-between px-3 position-absolute top-0 start-0 end-0"
            style={{ height: '100%', zIndex: 2 }}
          >
            {strings.map((str) => {
              const isTargetString = activeNote?.string === str;
              const isNextString = nextNote?.string === str && !isTargetString;

              let stringColor = 'linear-gradient(to right, #7b7570, #a69f99, #5e5955)';
              let glow = 'none';

              if (isTargetString) {
                stringColor = 'linear-gradient(to right, #ffb300, #fffcf0, #ffb300)';
                glow = '0 0 14px #ffb300';
              } else if (isNextString) {
                stringColor = 'linear-gradient(to right, #26a69a, #e0f2f1, #26a69a)';
                glow = '0 0 10px #26a69a';
              }

              return (
                <div
                  key={str}
                  className="position-relative h-100"
                  style={{ width: '3px', background: stringColor, boxShadow: glow }}
                >
                  <span
                    className="position-absolute top-100 start-50 translate-middle-x fw-bold mt-2"
                    style={{ fontSize: '12px', color: '#a89a93', fontFamily: 'serif' }}
                  >
                    {str}
                  </span>

                  {isTargetString && activeNote && (
                    <div
                      className="position-absolute translate-middle rounded-circle d-flex align-items-center justify-content-center fw-bold text-black"
                      style={{
                        top: `${fingerY(activeNote.finger)}px`,
                        left: '1px',
                        width: '22px',
                        height: '22px',
                        background: 'radial-gradient(circle, #fff 10%, #d4af37 90%)',
                        border: '1px solid #ffea8a',
                        boxShadow: '0 0 15px #d4af37, 0 4px 8px rgba(0,0,0,0.5)',
                        zIndex: 5,
                        fontSize: '11px',
                      }}
                    >
                      {activeNote.note}
                    </div>
                  )}

                  {isNextString && nextNote && (
                    <div
                      className="position-absolute translate-middle rounded-circle"
                      style={{
                        top: `${fingerY(nextNote.finger)}px`,
                        left: '1px',
                        width: '20px',
                        height: '20px',
                        background: 'rgba(38, 166, 154, 0.15)',
                        border: '2px dashed #26a69a',
                        boxShadow: '0 0 8px #26a69a',
                        zIndex: 4,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
