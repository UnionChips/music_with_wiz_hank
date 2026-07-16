import React, { useState, useEffect, useRef, useMemo } from 'react';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import ViolinFingerboard from './ViolinFingerboard';
import MusicScoreDisplay from './MusicScoreDisplay';

/** Stairway intro feel — moderate ballad tempo */
const TEMPO_BPM = 72;
const PX_PER_MS = 0.2;

export default function ViolinGuitarHero({ songName, onBack }) {
  const [isPlaying] = useState(true);
  const [currentNote, setCurrentNote] = useState(null);
  const [nextNote, setNextNote] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  const notes = useMemo(
    () => [
      { id: 1, string: 'A', note: 'A', finger: 0, targetTime: 2000 },
      { id: 2, string: 'E', note: 'B', finger: 1, targetTime: 3500 },
      { id: 3, string: 'E', note: 'C', finger: 2, targetTime: 5000 },
      { id: 4, string: 'E', note: 'E', finger: 4, targetTime: 6500 },
      { id: 5, string: 'A', note: 'E', finger: 4, targetTime: 8000 },
      { id: 6, string: 'E', note: 'G', finger: 2, targetTime: 9500 },
      { id: 7, string: 'A', note: 'E', finger: 4, targetTime: 11000 },
      { id: 8, string: 'E', note: 'C', finger: 2, targetTime: 12500 },
    ],
    []
  );

  // Word-by-word karaoke (not phrase chunks) for a smooth lyric stream
  const lyricsTimeline = useMemo(
    () => [
      { time: 1800, text: "There's" },
      { time: 2300, text: 'a' },
      { time: 2600, text: 'lady' },
      { time: 3400, text: "who's" },
      { time: 3900, text: 'sure' },
      { time: 4800, text: 'all' },
      { time: 5200, text: 'that' },
      { time: 5600, text: 'glitters' },
      { time: 6600, text: 'is' },
      { time: 7000, text: 'gold' },
      { time: 8200, text: 'And' },
      { time: 8600, text: "she's" },
      { time: 9100, text: 'buying' },
      { time: 9800, text: 'a' },
      { time: 10200, text: 'stairway' },
      { time: 11200, text: 'to' },
      { time: 11600, text: 'heaven' },
    ],
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // High → low pitch: E on top. All four strings are always painted.
    const STRING_ORDER = ['E', 'A', 'D', 'G'];
    const stringY = { E: 52, A: 112, D: 172, G: 232 };
    const hitLineX = 180;
    const stringStartX = 52;
    const labelX = 26;
    // Frozen clock when playback is stopped so the stage still paints
    let frozenElapsed = 0;

    const drawSilverString = (y, thickness = 3) => {
      const g = ctx.createLinearGradient(0, y - thickness, 0, y + thickness);
      g.addColorStop(0, '#8b949e');
      g.addColorStop(0.35, '#f1f4f7');
      g.addColorStop(0.5, '#c8d0d8');
      g.addColorStop(0.65, '#f8fafc');
      g.addColorStop(1, '#9aa3ad');
      ctx.strokeStyle = g;
      ctx.lineWidth = thickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(stringStartX, y);
      ctx.lineTo(canvas.width - 8, y);
      ctx.stroke();
      // soft highlight along the wire
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(stringStartX, y - 1);
      ctx.lineTo(canvas.width - 8, y - 1);
      ctx.stroke();
    };

    /** Always-visible string bed + G/D/A/E labels just above each wire */
    const drawStringStage = () => {
      ctx.fillStyle = '#181311';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // subtle lane guides so the four strings read even when idle
      STRING_ORDER.forEach((str) => {
        const y = stringY[str];
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(stringStartX, y - 18, canvas.width - stringStartX - 8, 36);
      });

      STRING_ORDER.forEach((str) => {
        const y = stringY[str];
        const thickness = str === 'G' || str === 'D' ? 4.5 : 3.25;
        drawSilverString(y, thickness);

        // Label sits just above the virtual string (not on top of it)
        ctx.save();
        ctx.font = "700 18px 'Fredoka', 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = '#f5e6b8';
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 1;
        ctx.fillText(str, labelX, y - 6);
        ctx.restore();
      });

      // Hit line
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(hitLineX, 12);
      ctx.lineTo(hitLineX, canvas.height - 12);
      ctx.stroke();
    };

    const drawNotes = (elapsed) => {
      let active = null;

      notes.forEach((note) => {
        const noteX = hitLineX + (note.targetTime - elapsed) * PX_PER_MS;
        if (noteX > 0 && noteX < canvas.width) {
          const y = stringY[note.string];
          const near = Math.abs(noteX - hitLineX) < 25;
          if (near) active = note;

          ctx.fillStyle = near ? '#d4af37' : '#2d4a6b';
          ctx.beginPath();
          ctx.arc(noteX, y, 18, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = "700 14px 'Fredoka', 'Segoe UI', sans-serif";
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(near || noteX <= hitLineX ? note.note : String(note.finger), noteX, y);
          ctx.textBaseline = 'alphabetic';
        }
      });

      if (active) {
        const idx = notes.findIndex((n) => n.id === active.id);
        setNextNote(idx !== -1 && idx + 1 < notes.length ? notes[idx + 1] : null);
      } else {
        setNextNote(notes.find((n) => n.targetTime - elapsed > 0) || null);
      }
      setCurrentNote(active);
    };

    const renderLoop = () => {
      // Keep painting the stage even when stopped so all 4 strings stay visible
      let elapsed;
      if (isPlaying) {
        elapsed = Date.now() - startTimeRef.current;
        frozenElapsed = elapsed;
        setElapsedTime(elapsed);
      } else {
        elapsed = frozenElapsed;
      }

      drawStringStage();
      drawNotes(elapsed);

      animationRef.current = requestAnimationFrame(renderLoop);
    };

    // Immediate paint (covers first frame / stopped state)
    drawStringStage();
    renderLoop();

    return () => cancelAnimationFrame(animationRef.current);
  }, [isPlaying, notes]);

  const lyricTimelineX = 160;

  return (
    <div
      className="min-h-100 p-4"
      style={{
        background: 'radial-gradient(circle at top left, #fff7c2 0%, #f7df8e 45%, #e8c772 100%)',
        color: '#f7f5f2',
      }}
    >
      <div
        className="d-flex justify-content-between align-items-center mb-4 pb-3"
        style={{ borderBottom: '1px solid #28201d' }}
      >
        <Button
          variant="outline-light"
          onClick={onBack}
          className="fw-bold px-4 py-2"
          style={{ borderColor: '#544540', color: '#c4b3a9' }}
        >
          ← Back to Hub
        </Button>
        <div className="text-center">
          <h2 className="fw-bold mb-0" style={{ color: '#d4af37', fontFamily: 'serif' }}>
            Hieronymus's studio
          </h2>
          <small style={{ color: '#8c7e78', letterSpacing: '1.5px', fontSize: '12px' }}>
            {songName}
          </small>
        </div>
        <div
          className="px-4 py-2 rounded fw-bold fs-5 d-flex align-items-center gap-2"
          style={{ background: '#1c1613', border: '1px solid #3c2f2f', color: '#d4af37' }}
          title="Beats per minute"
        >
          <span style={{ color: '#8c7e78', fontSize: '13px', fontWeight: 600 }}>Tempo</span>
          <span className="text-white" style={{ fontFamily: 'serif' }}>
            ♩ = {TEMPO_BPM}
          </span>
        </div>
      </div>

      <Row className="g-4">
        <Col lg={9}>
          <div
            className="position-relative rounded-4 overflow-hidden border shadow"
            style={{ borderColor: '#3c2f2f' }}
          >
            <canvas ref={canvasRef} width={800} height={280} className="w-100 d-block" />
          </div>
        </Col>
        <Col lg={3}>
          <ViolinFingerboard activeNote={currentNote} nextNote={nextNote} />
        </Col>
      </Row>

      <Row className="mt-2">
        <Col xs={12}>
          <MusicScoreDisplay
            notes={notes}
            elapsed={elapsedTime}
            tempo={TEMPO_BPM}
            songTitle={songName}
          />

          {/* Smooth word-stream lyrics */}
          <div
            className="mt-4 p-3 rounded-4 position-relative overflow-hidden"
            style={{
              background: 'linear-gradient(180deg, #241c18 0%, #1c1613 100%)',
              border: '1px solid #3c2f2f',
              height: '100px',
            }}
          >
            <div
              className="position-absolute top-0 start-0 px-3 pt-2"
              style={{
                color: '#6b5f58',
                fontSize: '10px',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                zIndex: 2,
              }}
            >
              Lyrics
            </div>

            {/* Playhead */}
            <div
              className="position-absolute top-0 bottom-0 d-flex flex-column justify-content-between align-items-center"
              style={{ left: `${lyricTimelineX}px`, width: '2px', zIndex: 10 }}
            >
              <span style={{ color: '#ef4444', fontSize: '12px' }}>▼</span>
              <div className="w-100 h-100 bg-danger opacity-40" />
              <span style={{ color: '#ef4444', fontSize: '12px' }}>▲</span>
            </div>

            <div className="w-100 h-100 position-relative">
              {lyricsTimeline.map((lyric, idx) => {
                const textX = lyricTimelineX + (lyric.time - elapsedTime) * 0.22;
                const dist = textX - lyricTimelineX;
                const isCurrent = Math.abs(dist) < 48;
                const isPast = dist < -48;

                if (textX < -120 || textX > 1100) return null;

                return (
                  <div
                    key={`${lyric.text}-${idx}`}
                    className="position-absolute top-50 translate-middle-y"
                    style={{
                      left: `${textX}px`,
                      color: isCurrent ? '#f5e6b8' : isPast ? '#5c524c' : '#b8a99c',
                      fontSize: isCurrent ? '32px' : '24px',
                      fontFamily: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
                      fontWeight: isCurrent ? 600 : 500,
                      fontStyle: 'italic',
                      letterSpacing: '0.02em',
                      whiteSpace: 'nowrap',
                      textShadow: isCurrent
                        ? '0 0 18px rgba(212,175,55,0.45), 0 2px 4px rgba(0,0,0,0.4)'
                        : '0 1px 2px rgba(0,0,0,0.3)',
                      opacity: isPast ? 0.45 : 1,
                      transform: `translateY(-50%) scale(${isCurrent ? 1.05 : 1})`,
                      transition: 'color 0.12s ease, font-size 0.12s ease, opacity 0.12s ease',
                    }}
                  >
                    {lyric.text}
                  </div>
                );
              })}
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
}
