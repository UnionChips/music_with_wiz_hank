import React, { useState, useEffect, useRef } from 'react';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import ViolinFingerboard from './ViolinFingerboard';
import MusicScoreDisplay from './MusicScoreDisplay';
import { getAudioContext, playViolinNote } from '../audio/violinSynth';

export default function ViolinGuitarHero({ songName, onBack }) {
  const [isPlaying] = useState(true);
  const [currentNote, setCurrentNote] = useState(null);
  const [nextNote, setNextNote] = useState(null);
  const [currentLyric, setCurrentLyric] = useState("");
  
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  // Track which timeline notes already fired audio (scroll logic stays independent)
  const playedNoteIdsRef = useRef(new Set());

  const notes = [
    { id: 1, string: 'A', note: 'A', finger: 0, targetTime: 2000 },
    { id: 2, string: 'E', note: 'B', finger: 1, targetTime: 3500 },
    { id: 3, string: 'E', note: 'C', finger: 2, targetTime: 5000 },
    { id: 4, string: 'E', note: 'E', finger: 4, targetTime: 6500 },
    { id: 5, string: 'A', note: 'E', finger: 4, targetTime: 8000 },
    { id: 6, string: 'E', note: 'G', finger: 2, targetTime: 9500 }, 
    { id: 7, string: 'A', note: 'E', finger: 4, targetTime: 11000 },
    { id: 8, string: 'E', note: 'C', finger: 2, targetTime: 12500 }
  ];

  const lyrics = [
    { time: 0, text: "☕ Warm up your fingers..." },
    { time: 1800, text: "There is a lady who is sure..." },
    { time: 7500, text: "...all that glitters is gold." }
  ];

  // Unlock audio on first user gesture (browser autoplay policy)
  useEffect(() => {
    const unlock = () => {
      getAudioContext();
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const stringY = { 'E': 40, 'A': 100, 'D': 160, 'G': 220 };
    const hitLineX = 180;

    const renderLoop = () => {
      if (!isPlaying) return;
      
      ctx.fillStyle = '#181311';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      Object.entries(stringY).forEach(([str, y]) => {
        ctx.strokeStyle = '#322824';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        ctx.fillStyle = '#8c7e78';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(str, 25, y + 4);
      });

      ctx.strokeStyle = '#d4af37'; 
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(hitLineX, 0); ctx.lineTo(hitLineX, canvas.height); ctx.stroke();

      const elapsed = Date.now() - startTimeRef.current;
      let active = null;

      notes.forEach((note) => {
        const noteX = hitLineX + ((note.targetTime - elapsed) * 0.2); 
        if (noteX > 0 && noteX < canvas.width) {
          const y = stringY[note.string];
          const near = Math.abs(noteX - hitLineX) < 25;
          if (near) active = note;

          // Fire violin sample once when the note first crosses the hit window
          if (near && !playedNoteIdsRef.current.has(note.id)) {
            playedNoteIdsRef.current.add(note.id);
            playViolinNote(note, { duration: 0.9, velocity: 0.88 });
          }

          ctx.fillStyle = near ? '#d4af37' : '#2d4a6b';
          ctx.beginPath(); ctx.arc(noteX, y, 18, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText((near || noteX <= hitLineX) ? note.note : note.finger, noteX, y + 5);
        }
      });

      // Fixed: Dynamic text updates without re-triggering dependency updates
      const txt = lyrics.reduce((acc, l) => elapsed >= l.time ? l.text : acc, "");
      setCurrentLyric(txt);

      if (active) {
        const idx = notes.findIndex(n => n.id === active.id);
        setNextNote(idx !== -1 && idx + 1 < notes.length ? notes[idx + 1] : null);
      } else {
        setNextNote(notes.find(n => (n.targetTime - elapsed) > 0) || null);
      }
      setCurrentNote(active);
      animationRef.current = requestAnimationFrame(renderLoop);
    };

    renderLoop();
    return () => cancelAnimationFrame(animationRef.current);
  }, [isPlaying]); // Simplified dependency array keeps timelines locked solid

  return (
    <div className="min-h-100 p-4" style={{ backgroundColor: '#120e0d', color: '#f7f5f2' }}>
      <div className="d-flex justify-content-between align-items-center mb-4 pb-3" style={{ borderBottom: '1px solid #28201d' }}>
        <Button variant="outline-light" onClick={onBack} className="fw-bold px-4 py-2" style={{ borderColor: '#544540', color: '#c4b3a9' }}>
          ← Back to Hub
        </Button>
        <div className="text-center">
          <h2 className="fw-bold mb-0" style={{ color: '#d4af37', fontFamily: 'serif' }}>{songName}</h2>
          <small style={{ color: '#8c7e78', letterSpacing: '1px' }}>HIERONYMUS TIMELINE PANEL</small>
        </div>
        <div className="px-4 py-2 rounded fw-bold fs-5" style={{ background: '#1c1613', border: '1px solid #3c2f2f', color: '#d4af37' }}>
          Score: <span className="text-white">0</span>
        </div>
      </div>

      <Row className="g-4">
        <Col lg={9}>
          <div className="position-relative rounded-4 overflow-hidden border shadow" style={{ borderColor: '#3c2f2f' }}>
            <canvas ref={canvasRef} width={800} height={280} className="w-100 d-block" />
          </div>
        </Col>
        <Col lg={3}><ViolinFingerboard activeNote={currentNote} nextNote={nextNote} /></Col>
      </Row>

      <Row className="mt-2">
        <Col xs={12}>
          <MusicScoreDisplay activeNote={currentNote} />
          <div className="mt-4 p-4 rounded-4 text-center fs-3 shadow-sm fw-light" 
               style={{ background: '#1c1613', border: '1px solid #3c2f2f', color: '#ebdcd0', fontFamily: 'serif' }}>
            "{currentLyric}"
          </div>
        </Col>
      </Row>
    </div>
  );
}