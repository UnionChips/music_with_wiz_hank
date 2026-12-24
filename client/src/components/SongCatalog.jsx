import { useEffect, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { fetchSongs } from '../songs/songApi';
import { requestSong } from '../songs/songRequestApi';

const ROBOITAR_PROTOTYPE_SRC = `${import.meta.env.BASE_URL}roboitar-prototype.jpg`;
const ROBOITAR_COMING_SOON = "Song's will materialize, shortly";

export default function SongCatalog({ onSelectSong }) {
    const [songs, setSongs] = useState([]);
    const [instrument, setInstrument] = useState('viotin');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [request, setRequest] = useState('');
    const [requestStatus, setRequestStatus] = useState('');
    const showingRoboitar = instrument === 'guitar';

    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');
        fetchSongs(instrument)
            .then((items) => { if (active) setSongs(items); })
            .catch((requestError) => { if (active) setError(requestError.message); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [instrument]);

    const handleRequest = async (event) => {
        event.preventDefault();
        if (!request.trim()) return;
        if (import.meta.env.VITE_STATIC === 'true') {
            setRequestStatus('Asking for a new song needs the full studio server.');
            return;
        }
        setRequestStatus('Wiz Hank is preparing parameters...');
        try {
            const result = await requestSong({ song: request, instrument, skillLevel: 'beginner', style: 'first position' });
            setRequestStatus(result.matchedSong ? `Found: ${result.matchedSong.title}` : 'Request prepared for review.');
        } catch (requestError) {
            setRequestStatus(requestError.message);
        }
    };

    return (
        <div>
            <form className="d-flex gap-2 mb-3" onSubmit={handleRequest}>
                <input className="form-control" value={request} onChange={(event) => setRequest(event.target.value)} placeholder="Ask for a song..." />
                <Button type="submit" variant="info">Ask Wiz Hank</Button>
            </form>
            {import.meta.env.VITE_STATIC === 'true' && (
                <p className="text-center" style={{ color: '#f5e6b8' }}>
                    Asking for a new song needs the full studio server. Songs already in the library are ready to practice.
                </p>
            )}
            {requestStatus && <p className="text-center text-info">{requestStatus}</p>}
            <div className="d-flex justify-content-center gap-2 mb-4">
                <Button variant={instrument === 'viotin' ? 'warning' : 'outline-light'} onClick={() => setInstrument('viotin')}>Viotin</Button>
                <Button variant={instrument === 'guitar' ? 'success' : 'outline-light'} onClick={() => setInstrument('guitar')}>Roboitar</Button>
            </div>
            {showingRoboitar ? (
                <div className="roboitar-coming-soon">
                    <img
                        className="roboitar-prototype-photo"
                        src={ROBOITAR_PROTOTYPE_SRC}
                        alt="Roboitar prototype"
                    />
                    <p className="roboitar-coming-soon-sign">{ROBOITAR_COMING_SOON}</p>
                </div>
            ) : (
                <>
                    {loading && <p className="text-center text-light">Loading songs...</p>}
                    {error && <p className="text-center text-danger">{error}</p>}
                    {!loading && !error && <Row className="justify-content-center g-4">{songs.map((song) => (
                        <Col key={song.id} md={7} lg={6}>
                            <Card className="h-100 bg-dark text-light border-secondary"><Card.Body className="d-flex flex-column">
                                <Card.Title>{song.title}</Card.Title>
                                <Card.Subtitle className="mb-2 text-secondary">{song.composer} · {song.key}</Card.Subtitle>
                                <Card.Text>{song.description}</Card.Text>
                                <Card.Text className="small text-secondary">{song.noteCount} notes · {song.defaultTempo} BPM · {song.instrument}</Card.Text>
                                <Button className="mt-auto" variant={song.instrument === 'guitar' ? 'success' : 'warning'} onClick={() => onSelectSong(song.id)}>Start Lesson</Button>
                            </Card.Body></Card>
                        </Col>
                    ))}</Row>}
                </>
            )}
        </div>
    );
}
