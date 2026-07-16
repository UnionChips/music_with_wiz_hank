import React, { useState } from 'react';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import ViolinGuitarHero from './components/ViolinGuitarHero';

export default function App() {
  const [practiceMode, setPracticeMode] = useState(false);

  if (practiceMode) {
    return (
      <ViolinGuitarHero 
        songName="Stairway to Heaven (Intro)" 
        onBack={() => setPracticeMode(false)} 
      />
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top left, #fff7c2 0%, #f7df8e 45%, #e8c772 100%)',
      }}
    >
      <Container className="py-5" style={{ maxWidth: '1050px' }}>
        <div className="text-center mb-5">
          <h1 className="display-4 fw-bold text-white mb-2">Hieronymus's studio</h1>
          <p className="lead text-muted">Learn violin with interactive practice</p>
        </div>

        <Row className="justify-content-center g-4 mb-5">
        <Col md={6} lg={5}>
          <div className="p-5 rounded-4 bg-dark border border-secondary text-center h-100 d-flex flex-column justify-content-between">
            <div>
              <h3 className="text-white mb-3">Interactive Practice</h3>
              <p className="text-muted small">
                Launch the interactive timeline studio, visualize string positions, and track scrolling fretboard arpeggios.
              </p>
            </div>
            <Button 
              variant="primary" 
              size="lg" 
              className="w-100 mt-4 fw-bold py-3"
              onClick={() => setPracticeMode(true)}
            >
              START PRACTICE
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
    </div>
  );
}