import React from 'react';

/**
 * Always-visible scrolling staff: every note stays on the score and
 * drifts left with the song so the full phrase is readable at a glance.
 */
export default function MusicScoreDisplay({
  notes = [],
  elapsed = 0,
  tempo = 72,
  songTitle = 'Sheet Music',
}) {
  const staffPositions = {
    E5: 0,
    D5: 12.5,
    C5: 25,
    B4: 37.5,
    A4: 50,
    G4: 62.5,
    F4: 75,
    E4: 87.5,
  };

  // Playhead (fixed) and scroll speed (px per ms) — match the note highway
  const scoreTimelineX = 120;
  const pxPerMs = 0.18;
  const noteSpacingMs = 400;

  // Always render every note; position is absolute on the scrolling strip
  const noteAtX = (targetTime) => scoreTimelineX + (targetTime - elapsed) * pxPerMs;

  return (
    <div
      className="w-100 mt-4 p-4 rounded-4"
      style={{ background: '#1c1613', border: '1px solid #3c2f2f' }}
    >
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6
          className="text-start tracking-widest small mb-0"
          style={{
            color: '#f5e6b8',
            fontSize: '13px',
            fontFamily: "'Fredoka', 'Segoe UI', system-ui, sans-serif",
            fontWeight: 600,
            letterSpacing: '0.04em',
          }}
        >
          🎵 {songTitle}
        </h6>
        <span style={{ color: '#8c7e78', fontSize: '11px', fontFamily: 'serif' }}>
          ♩ = {tempo}
        </span>
      </div>

      <div
        className="position-relative py-5 rounded-3 shadow-inner overflow-hidden"
        style={{
          minHeight: '160px',
          backgroundColor: '#fff8e1',
          border: '2px solid #e3d7b5',
        }}
      >
        {/* Five staff lines */}
        <div
          className="w-100 position-absolute top-50 translate-middle-y d-flex flex-column justify-content-between"
          style={{ height: '72px', zIndex: 1 }}
        >
          {[1, 2, 3, 4, 5].map((line) => (
            <div
              key={line}
              className="w-100 bg-black"
              style={{ height: '1.5px', opacity: 0.8 }}
            />
          ))}
        </div>

        {/* Fixed playhead */}
        <div
          className="position-absolute top-0 bottom-0"
          style={{
            left: `${scoreTimelineX}px`,
            width: '2px',
            background: 'rgba(212, 175, 55, 0.55)',
            zIndex: 3,
            pointerEvents: 'none',
          }}
        />

        {/* Treble clef — always on */}
        <div
          className="position-absolute start-0 top-50 fw-bold ps-3"
          style={{
            color: '#111',
            fontSize: '58px',
            lineHeight: 1,
            transform: 'translateY(-52%)',
            zIndex: 10,
            fontFamily: 'serif',
            textShadow: '0 1px 0 rgba(255,255,255,0.4)',
          }}
        >
          𝄞
        </div>

        {/* All notes, always painted — scroll with the song */}
        <div
          className="w-100 h-100 position-absolute top-0 start-0"
          style={{ zIndex: 4 }}
        >
          {notes.map((note, index) => {
            const noteX = noteAtX(note.targetTime);
            // Keep notes on-screen for a wide window so the score feels continuous
            if (noteX < -40 || noteX > 1100) return null;

            const lookupKey = `${note.note}${
              note.string === 'E' && note.finger !== 4 ? '5' : '4'
            }`;
            const topPos =
              staffPositions[lookupKey] !== undefined ? staffPositions[lookupKey] : 50;
            const isAtPlayhead = Math.abs(noteX - scoreTimelineX) < 22;
            const isPast = noteX < scoreTimelineX - 8;

            return (
              <div
                key={note.id ?? index}
                className="position-absolute d-flex flex-column align-items-center"
                style={{
                  left: `${noteX}px`,
                  top: `calc(50% + (${topPos * 0.72}px - 36px))`,
                  transform: 'translate(-50%, -50%)',
                  opacity: isPast ? 0.35 : 1,
                  transition: 'opacity 0.12s linear',
                }}
              >
                {/* Note head — always visible */}
                <div
                  className="d-flex align-items-center justify-content-center fw-bold"
                  style={{
                    width: '26px',
                    height: '18px',
                    borderRadius: '50%',
                    backgroundColor: isAtPlayhead ? '#d4af37' : '#111',
                    border: isAtPlayhead ? '2px solid #fff8e1' : '1.5px solid #000',
                    color: isAtPlayhead ? '#1c1613' : '#fff',
                    transform: 'rotate(-18deg)',
                    fontSize: '11px',
                    boxShadow: isAtPlayhead
                      ? '0 0 12px rgba(212,175,55,0.7)'
                      : '0 1px 2px rgba(0,0,0,0.25)',
                  }}
                >
                  <span style={{ transform: 'rotate(18deg)' }}>{note.note}</span>
                </div>
                {/* Stem */}
                <div
                  style={{
                    width: '2px',
                    height: '28px',
                    marginTop: '-2px',
                    marginLeft: '10px',
                    background: isAtPlayhead ? '#d4af37' : '#111',
                    opacity: isPast ? 0.35 : 1,
                  }}
                />
              </div>
            );
          })}

          {/* Ghost guide marks so the staff never looks empty before first note */}
          {notes.length === 0 &&
            [0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={`ghost-${i}`}
                className="position-absolute rounded-circle"
                style={{
                  left: `${scoreTimelineX + 80 + i * noteSpacingMs * pxPerMs}px`,
                  top: '50%',
                  width: '14px',
                  height: '10px',
                  background: 'rgba(0,0,0,0.08)',
                  transform: 'translate(-50%, -50%) rotate(-18deg)',
                }}
              />
            ))}
        </div>
      </div>
    </div>
  );
}
