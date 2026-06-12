import { useState } from 'react';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';

const SONGS = [
    {
        id: 'sunshine',
        title: 'Sunny Song',
        color: '#ffd966',
        notes: ['C4', 'E4', 'G4', 'C5'],
    },
    {
        id: 'rainbow',
        title: 'Rainbow Rhyme',
        color: '#8fd9a8',
        notes: ['G4', 'A4', 'G4', 'E4'],
    },
    {
        id: 'happy',
        title: 'Happy Hop',
        color: '#ffa8a8',
        notes: ['C4', 'D4', 'E4', 'G4'],
    },
];

const TONAL_FREQUENCIES = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    C5: 523.25,
};

function getFrequency(note) {
    return TONAL_FREQUENCIES[note] || 440;
}

function playSong(notes) {
    if (!window.AudioContext && !window.webkitAudioContext) {
        return;
    }

    const context = new (window.AudioContext || window.webkitAudioContext)();
    const startTime = context.currentTime + 0.1;
    let next = startTime;

    notes.forEach((note, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const frequency = getFrequency(note);
        const duration = 0.6;

        oscillator.frequency.value = frequency;
        oscillator.type = 'triangle';
        gain.gain.setValueAtTime(0.0001, next);
        gain.gain.exponentialRampToValueAtTime(0.35, next + 0.05);
        gain.gain.setValueAtTime(0.35, next + duration - 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, next + duration);

        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(next);
        oscillator.stop(next + duration);

        next += duration + 0.1;
    });
}

export function MusicLibrary() {
    const [playingId, setPlayingId] = useState(null);

    const handlePlay = (song) => {
        setPlayingId(song.id);
        playSong(song.notes);
        window.setTimeout(() => setPlayingId(null), song.notes.length * 700 + 100);
    };

    return (
        <div className="music-library">
            <h2 className="section-title">Music Library</h2>
            <p className="section-copy">Tap a song to hear it play and see the big buttons light up.</p>
            <Row className="g-3 music-grid">
                {SONGS.map((song) => (
                    <Col key={song.id} xs={12} md={4}>
                        <Card className="music-card" style={{ backgroundColor: song.color }}>
                            <Card.Body className="d-flex flex-column justify-content-between h-100">
                                <div>
                                    <Card.Title className="song-title">{song.title}</Card.Title>
                                    <Card.Text className="song-caption">Big tap target for toddlers.</Card.Text>
                                </div>
                                <Button
                                    size="lg"
                                    variant={playingId === song.id ? 'dark' : 'light'}
                                    onClick={() => handlePlay(song)}
                                >
                                    {playingId === song.id ? 'Playing...' : 'Play'}
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </div>
    );
}
