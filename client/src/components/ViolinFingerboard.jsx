import React from 'react';

/**
 * First-position beginner board.
 *
 * Spacing uses whole–whole–half–whole (semitones 0, 2, 4, 5, 7).
 * White strips mimic beginner finger tapes.
 *
 * Strings G–D–A–E run left → right and are always drawn (silver),
 * with gold/teal highlight overlaid when a note is active/next.
 */
const BOARD_H = 320;
const NUT_H = 10;
const PLAYABLE_H = BOARD_H - NUT_H - 28;

const FIRST_POS_FRAC = {
  0: 0,
  1: 2 / 7,
  2: 4 / 7,
  3: 5 / 7,
  4: 1,
};

function fingerY(finger) {
  const f = Number(finger);
  const frac = FIRST_POS_FRAC[f] ?? FIRST_POS_FRAC[0];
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

// Teaching-diagram order: G–D–A–E left → right
const STRINGS_LTR = ['G', 'D', 'A', 'E'];

// Even horizontal slots so labels and strings share the same center
const STRING_SLOT = {
  G: '12.5%',
  D: '37.5%',
  A: '62.5%',
  E: '87.5%',
};

const SILVER_STRING =
  'linear-gradient(to right, #9aa3ad 0%, #f1f4f7 35%, #c8d0d8 50%, #f8fafc 65%, #8b949e 100%)';

export default function ViolinFingerboard({ activeNote, nextNote }) {
  return (
    <div
      className="p-4 rounded-4 text-center text-white h-100 d-flex flex-column justify-content-center"
      style={{ background: '#0f3a16', border: '1px solid #194a21' }}
    >
      <div className="d-flex justify-content-center align-items-start gap-2">
        <div
          className="position-relative"
          style={{ width: '52px', height: `${BOARD_H + 28}px`, flexShrink: 0 }}
        >
          {/* Spacer matches label row so finger labels line up with the neck */}
          <div style={{ height: '28px' }} />
          <div className="position-relative" style={{ height: `${BOARD_H}px` }}>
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
        </div>

        <div style={{ width: '140px' }}>
          {/* G D A E — same slots as strings, sitting just above each wire */}
          <div className="position-relative w-100" style={{ height: '26px' }}>
            {STRINGS_LTR.map((str) => (
              <span
                key={`label-${str}`}
                className="position-absolute bottom-0 translate-middle-x fw-bold"
                style={{
                  left: STRING_SLOT[str],
                  fontSize: '18px',
                  color: '#f5e6b8',
                  fontFamily: "'Fredoka', 'Segoe UI', system-ui, sans-serif",
                  letterSpacing: '0.06em',
                  textShadow: '0 1px 3px rgba(0,0,0,0.55)',
                  lineHeight: 1,
                  paddingBottom: '2px',
                }}
              >
                {str}
              </span>
            ))}
          </div>

          <div
            className="position-relative w-100"
            style={{
              height: `${BOARD_H}px`,
              backgroundColor: '#0f3a16',
              backgroundImage:
                'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px), linear-gradient(to right, #0d310f, #163f15, #12420f, #163f15, #0d310f)',
              borderRadius: '4px 4px 12px 12px',
              borderLeft: '5px solid #0d260c',
              borderRight: '5px solid #0d260c',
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

            {/* Beginner finger tapes */}
            {TAPE_FINGERS.map((f) => (
              <div
                key={`tape-${f}`}
                className="position-absolute start-0 w-100"
                style={{
                  top: `${fingerY(f)}px`,
                  height: f === 3 ? '5px' : '6px',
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

            {/* Always-on silver strings, centered under G D A E */}
            {STRINGS_LTR.map((str) => {
              const isTargetString = activeNote?.string === str;
              const isNextString = nextNote?.string === str && !isTargetString;

              // Base silver always present; active/next only add glow + accent stripe
              let accent = null;
              let glow =
                '0 0 4px rgba(255,255,255,0.35), 0 0 1px rgba(200,210,220,0.9)';

              if (isTargetString) {
                accent = 'linear-gradient(to right, #ffb300, #fffcf0, #ffb300)';
                glow = '0 0 14px #ffb300, 0 0 4px rgba(255,255,255,0.5)';
              } else if (isNextString) {
                accent = 'linear-gradient(to right, #26a69a, #e0f2f1, #26a69a)';
                glow = '0 0 10px #26a69a, 0 0 4px rgba(255,255,255,0.4)';
              }

              return (
                <div
                  key={str}
                  className="position-absolute top-0"
                  style={{
                    left: STRING_SLOT[str],
                    transform: 'translateX(-50%)',
                    width: '4px',
                    height: '100%',
                    zIndex: 2,
                  }}
                >
                  {/* Permanent silver core */}
                  <div
                    className="position-absolute top-0 start-0 w-100 h-100"
                    style={{
                      background: SILVER_STRING,
                      boxShadow: glow,
                      borderRadius: '2px',
                    }}
                  />
                  {/* Optional highlight overlay — silver core stays underneath */}
                  {accent && (
                    <div
                      className="position-absolute top-0 start-0 w-100 h-100"
                      style={{
                        background: accent,
                        borderRadius: '2px',
                        opacity: 0.92,
                      }}
                    />
                  )}

                  {isTargetString && activeNote && (
                    <div
                      className="position-absolute translate-middle rounded-circle d-flex align-items-center justify-content-center fw-bold text-black"
                      style={{
                        top: `${fingerY(activeNote.finger)}px`,
                        left: '50%',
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
                        left: '50%',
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
