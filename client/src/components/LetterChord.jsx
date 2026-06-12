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
  F: [{ note: 'F', freq: '349.23 Hz' }, { note: 'A', freq: '440.00 Hz' }, { note: 'C', freq: '523.25 Hz' }]
};

export function LetterChord({ letter }) {
  const [activeFreq, setActiveFreq] = useState('');
  const notes = CHORD_MAPS[letter || 'C'];
  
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
        ctx.fillStyle = p.color;

        if (p.type === 'bubble') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3;
          ctx.stroke();
          p.size += 0.8;
        } else if (p.type === 'star') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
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

  const spawnBubbles = (e) => {
    const startX = e.clientX || (e.touches && e.touches[0]?.clientX) || window.innerWidth / 2;
    const startY = e.clientY || (e.touches && e.touches[0]?.clientY) || window.innerHeight / 2;
    const colors = ['#38bdf8', '#60a5fa', '#34d399', '#f472b6', '#fbbf24'];

    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        x: startX + (Math.random() * 40 - 20),
        y: startY + (Math.random() * 40 - 20),
        vx: (Math.random() * 4 - 2),
        vy: (Math.random() * -3 - 1),
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: Math.random() * 0.02 + 0.02,
        type: 'bubble'
      });
    }
  };

  const spawnStarFirework = () => {
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight * 0.35;
    const colors = ['#a855f7', '#ec4899', '#eab308', '#22c55e', '#3b82f6', '#ff0055'];

    for (let i = 0; i < 60; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      particlesRef.current.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: Math.random() * 0.015 + 0.015,
        type: 'star'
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
    spawnStarFirework();
    notes.forEach((n) => {
      playNoteAudio(n.freq);
    });
  };

  return (
    <div className="bg-white p-4 rounded-4 shadow-sm border position-relative">
      <canvas 
        ref={canvasRef} 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 9999
        }}
      />

      <div className="d-flex flex-column align-items-center mb-4">
        <button
          onClick={playWholeChordTogether}
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            padding: 0,
            cursor: 'pointer',
            borderRadius: '50%',
            overflow: 'hidden',
            boxShadow: '0 10px 25px rgba(99, 102, 241, 0.3)',
            transition: 'transform 0.1s ease',
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.92)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          onTouchStart={(e) => e.currentTarget.style.transform = 'scale(0.92)'}
          onTouchEnd={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <img 
            src="/wiz_harry_playing.png" 
            alt="Wiz Harry Playing" 
            style={{ 
              width: '220px', 
              height: '220px', 
              borderRadius: '50%',
              objectFit: 'cover',
              border: '6px solid #6366f1'
            }} 
          />
        </button>
        
        <h2 className="mt-3 fw-bold text-dark">{letter} Chord</h2>
        <p className="text-muted mb-4" style={{ fontSize: '18px' }}>
          Press Wiz Harry to play the whole {letter} Chord!
        </p>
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
                  spawnBubbles(e);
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