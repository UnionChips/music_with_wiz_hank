import React, { useState, useEffect, useRef } from 'react';
import Container from 'react-bootstrap/Container';
import AlphabetTiles from './AlphabetTiles';
import { LetterChord } from './LetterChord';

export function ToddlerApp({ onAdminRequest }) {
  const [currentView, setCurrentView] = useState('menu'); 
  const [selected, setSelected] = useState(null);
  
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);

  // Animation Loop for the Home Menu Particles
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
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        p.size += 0.6; 
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(updateParticles);
    };
    updateParticles();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [currentView]);

  // Spawns bursting soap bubbles right at finger tap locations
  const spawnHomeBubbles = (clientX, clientY) => {
    const colors = ['#38bdf8', '#60a5fa', '#34d399', '#f472b6', '#fbbf24', '#a855f7'];
    const startX = clientX || window.innerWidth / 2;
    const startY = clientY || window.innerHeight / 2;

    for (let i = 0; i < 12; i++) {
      particlesRef.current.push({
        x: startX + (Math.random() * 30 - 15),
        y: startY + (Math.random() * 30 - 15),
        vx: (Math.random() * 6 - 3),
        vy: (Math.random() * -4 - 2), 
        size: Math.random() * 6 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: Math.random() * 0.02 + 0.015
      });
    }
  };

  const handleTileClick = (letter) => {
    setSelected(letter);
    setTimeout(() => {
      setCurrentView('chord-room'); 
    }, 180); 
  };

  const returnToMenu = () => {
    setSelected(null);
    setCurrentView('menu');
  };

  return (
    <Container className="text-center py-4 position-relative">
      
      {/* Interactive Global Particle Canvas Layer */}
      {currentView === 'menu' && (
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
      )}
      
      {/* --- 1. GAME MENU VIEW --- */}
      {currentView === 'menu' && (
        <>
          <div className="d-flex justify-content-center mb-3">
            <img 
              src="/wiz_bob1.PNG" 
              alt="Wiz Bob playing guitar" 
              style={{ 
                width: '200px', 
                height: '200px', 
                objectFit: 'contain' 
              }} 
            />
          </div>

          <h1 className="display-4 fw-bold text-dark">Touch & Play</h1>
          <p className="lead text-muted mb-5">
            Tap big buttons to explore sounds and letters with Wiz Bob!
          </p>

          <h2 className="fw-bold text-primary mb-3">Choose a Letter</h2>
          <p className="text-muted mb-4">Tap a large letter to explore its chord.</p>

          <div onClick={(e) => {
            const clickedText = e.target.innerText?.trim();
            if (clickedText && ['A', 'B', 'C', 'D', 'E', 'F'].includes(clickedText)) {
              spawnHomeBubbles(e.clientX, e.clientY); 
              handleTileClick(clickedText);
            }
          }}>
            <AlphabetTiles onTileClick={() => {}} />
          </div>
        </>
      )}

      {/* --- 2. ACTIVE CHORD VIEW --- */}
      {currentView === 'chord-room' && (
        <div className="py-5">
          <h1 className="display-3 fw-bold text-primary mb-4">
            {selected} Chord
          </h1>
          
          <LetterChord letter={selected} />

          <div className="mt-5">
            <button 
              className="btn btn-lg btn-secondary px-5 py-3 rounded-pill shadow-sm fw-bold" 
              onClick={returnToMenu}
              style={{ fontSize: '24px' }}
            >
              ← Go Back Menu
            </button>
          </div>
        </div>
      )}
      
    </Container>
  );
}