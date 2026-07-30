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
        songName="Passacaglia (Handel) — Full Song"
        onBack={() => setPracticeMode(false)}
      />
    );
  }

  return (
    <div className="studio-page">
      <Container className="py-5" style={{ maxWidth: '1100px' }}>
        <div className="text-center mb-5">
          <h1
            className="display-4 fw-bold mb-2"
            style={{
              color: '#f5e6b8',
              textShadow: '0 2px 18px rgba(0,0,0,0.55), 0 0 40px rgba(212,175,55,0.25)',
            }}
          >
            Hieronymus&apos;s studio
          </h1>
          <p className="lead" style={{ color: 'rgba(230, 236, 245, 0.85)' }}>
            Learn violin with interactive practice
          </p>
        </div>

        <Row className="justify-content-center g-4 mb-5">
          <Col md={7} lg={6}>
            <div
              className="p-5 rounded-4 text-center h-100 d-flex flex-column justify-content-between"
              style={{
                background: 'rgba(12, 18, 32, 0.78)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                boxShadow: '0 18px 48px rgba(0,0,0,0.45)',
                backdropFilter: 'blur(6px)',
              }}
            >
              <div>
                <h3 className="mb-3" style={{ color: '#f5e6b8' }}>
                  Passacaglia Tutorial
                </h3>
                <p className="small mb-2" style={{ color: 'rgba(200, 210, 225, 0.8)' }}>
                  Full first-position Handel Passacaglia — theme, five variations, and reprise.
                  Scroll the live timeline, watch the fingerboard, and learn the whole song.
                </p>
                <p className="small mb-0" style={{ color: 'rgba(180, 190, 205, 0.65)' }}>
                  G. F. Handel · Suite in G minor
                </p>
              </div>
              <Button
                variant="primary"
                size="lg"
                className="w-100 mt-4 fw-bold py-3"
                onClick={() => setPracticeMode(true)}
              >
                START PASSACAGLIA
              </Button>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}