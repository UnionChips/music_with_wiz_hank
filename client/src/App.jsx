import React, { useEffect, useState } from 'react';
import Container from 'react-bootstrap/Container';
import SongCatalog from './components/SongCatalog';
import ViolinGuitarHero from './components/ViolinGuitarHero';
import ViotinTuner from './components/ViotinTuner';
import { fetchSong } from './songs/songApi';

const songIdFromHash = () => window.location.hash.replace(/^#\/?/, '').trim();
const isTunerRoute = (id) => id === 'tuner' || id === 'tuner-demo';

export default function App() {
    const [selectedSong, setSelectedSong] = useState(
        () => songIdFromHash() || null,
    );
    const [songData, setSongData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const onHash = () => {
            const id = songIdFromHash() || null;
            setSelectedSong((current) => {
                if (current !== id) setSongData(null);
                return id;
            });
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    useEffect(() => {
        if (!selectedSong || isTunerRoute(selectedSong)) return undefined;

        let active = true;
        setError('');
        fetchSong(selectedSong)
            .then((song) => {
                if (active) setSongData(song);
            })
            .catch((requestError) => {
                if (active) {
                    setSongData(null);
                    setError(requestError.message);
                }
            });

        return () => {
            active = false;
        };
    }, [selectedSong]);

    const chooseSong = (id) => {
        if (id) {
            window.location.hash = id;
            return;
        }
        if (window.location.hash) {
            window.history.pushState(
                null,
                '',
                `${window.location.pathname}${window.location.search}`,
            );
        }
        setSongData(null);
        setSelectedSong(null);
        setError('');
    };

    if (isTunerRoute(selectedSong)) {
        return (
            <div className="studio-page">
                <ViotinTuner
                    onBack={() => chooseSong(null)}
                    autoDemo={selectedSong === 'tuner-demo'}
                />
            </div>
        );
    }

    if (songData) {
        return (
            <ViolinGuitarHero
                songName={songData.title}
                songData={songData}
                onBack={() => chooseSong(null)}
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
                            textShadow:
                                '0 2px 18px rgba(0,0,0,0.55), 0 0 40px rgba(212,175,55,0.25)',
                        }}
                    >
                        Hieronymus&apos;s studio
                    </h1>
                    <p
                        className="lead"
                        style={{ color: 'rgba(230, 236, 245, 0.85)' }}
                    >
                        Choose a song, then practice with Wiz Hank
                    </p>
                </div>

                {selectedSong && !error ? (
                    <p className="text-center text-light">Loading song...</p>
                ) : (
                    <>
                        {error && (
                            <p className="text-center text-danger">{error}</p>
                        )}
                        <SongCatalog
                            onSelectSong={chooseSong}
                            onOpenTuner={() => chooseSong('tuner')}
                        />
                    </>
                )}
            </Container>
        </div>
    );
}
