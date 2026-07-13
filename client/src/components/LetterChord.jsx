import React, { useState, useEffect, useRef } from 'react';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';

const CHORD_MAPS = {
  A: [{ note: 'A', freq: '220.00 Hz' }, { note: 'C#', freq: '277.18 Hz' }, { note: 'E', freq: '329.63 Hz' }],
  B: [{ note: 'B', freq: '246.94 Hz' }, { note: 'D#', freq: '311.13 Hz' }, { note: 'F#', freq: '369.99 Hz' }],
  C: [{ note: 'C', freq: '261.63 Hz' }, { note: 'E', freq: '329.63 Hz' }, { note: 'G', freq: '392.00 Hz' }],
  D: [{ note: 'D', freq: '293.66 Hz' }, { note: 'F#', freq: '369.99 Hz' }, { note: 'A', freq: '440.00 Hz' }],
  E: [{ note: 'E', freq: '329.63 Hz' }, { note: 'G#', freq: '415.30 Hz' }, { note: 'B', freq: '493.88 Hz' }],
  F: [{ note: 'F', freq: '349.23 Hz' }, { note: 'A', freq: '440.00 Hz' }, { note: 'C', freq: '523.25 Hz' }],
  G: [{ note: 'G', freq: '392.00 Hz' }, { note: 'B', freq: '493.88 Hz' }, { note: 'D', freq: '587.33 Hz' }]
};

export function LetterChord({ letter }) {
  const [activeFreq, setActiveFreq] = useState('');
  const notes = CHORD_MAPS[letter] || CHORD_MAPS['C'];
  
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let animationFrameId;
    const updateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = particlesRef.current.filter(p => p.alpha > 0);
      
      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        
        // Render crisp apple text strings floating into space
        ctx.font = `${p.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍎', p.x, p.y);
        
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(updateParticles);
    };
    updateParticles();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const spawnApples = (e) => {
    const startX = e.clientX || window.innerWidth / 2;
    const startY = e.clientY || window.innerHeight / 2;

    // Burst a basket of apples outward when a block gets clicked!
    for (let i = 0; i < 10; i++) {
      particlesRef.current.push({
        x: startX + (Math.random() * 30 - 15),
        y: startY + (Math.random() * 30 - 15),
        vx: (Math.random() * 6 - 3),
        vy: (Math.random() * -5 - 2), // Shoots upwards gracefully
        size: Math.random() * 16 + 20, // Clean readable dimensions
        alpha: 1,
        decay: Math.random() * 0.015 + 0.015
      });
    }
  };

  const playNoteAudio = (frequency) => {
    const freqNum = parseFloat(frequency);
    if (!freqNum) return;

    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine'; 
    oscillator.frequency.setValueAtTime(freqNum, audioCtx.currentTime);
    
    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 1.2);
  };

  const playWholeChordTogether = () => {
    setActiveFreq('All Notes Blasting!');
    notes.forEach((n) => {
      playNoteAudio(n.freq);
    });
  };

  return (
    <div className="bg-white p-4 rounded-4 shadow-sm border position-relative">
      <canvas 
        ref={canvasRef} 
        style={{ 
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', 
          pointerEvents: 'none', zIndex: 9999 
        }} 
      />

      <div className="d-flex flex-column align-items-center mb-4">
        <button
          onClick={playWholeChordTogether}
          style={{
            background: 'none', border: 'none', outline: 'none', padding: 0, cursor: 'pointer',
            borderRadius: '50%', overflow: 'hidden', boxShadow: '0 12px 28px rgba(0, 0, 0, 0.15)',
            transition: 'transform 0.1s ease', width: '220px', height: '220px'
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.92)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          {letter === 'B' ? (
            <img 
              src="/wiz_blue.PNG" 
              alt="Blue Wizard Hank" 
              style={{ width: '100%', height: '100%', objectFit: 'cover', border: '6px solid #eab308' }}
              onError={(e) => { e.target.src = "/wiz_bob.png"; }}
            />
          ) : (
            <video
              src="/roboitar.mp4" autoPlay loop muted playsInline
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover', 
                border: '6px solid #f8fafc' // FIXED: Swapped the blue line ring for a clean white/light outline matching your theme
              }} 
            />
          )}
        </button>
        
        {/* Your Newly Configured Text Block Layout */}
        <h2 className="mt-4 fw-bold text-dark text-center" style={{ fontSize: '28px', lineHeight: '1.4' }}>
          Tap Wiz Hank's Guitar
          <br />
          <span className="text-muted fw-medium fs-4">Hear the {letter} Chord</span>
        </h2>
      </div>

      <Row className="justify-content-center g-4">
        {notes.map((n, idx) => (
          <Col xs={12} md={4} key={idx}>
            <div className="d-flex flex-column align-items-center">
              <Button 
                variant="primary" 
                className="w-100 py-4 fs-2 fw-bold shadow-sm rounded-4 letter-tile"
                onClick={(e) => {
                  setActiveFreq(n.freq);
                  playNoteAudio(n.freq);
                  spawnApples(e); // Triggers apple particles instantly on click
                }}
              >
                {n.note}
              </Button>
              <span className="mt-2 text-muted fw-bold small" style={{ minHeight: '20px' }}>
                {activeFreq === n.freq || activeFreq === 'All Notes Blasting!' ? n.freq : ' '}
              </span>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}