import React, { useEffect, useState } from 'react';
import Container from 'react-bootstrap/Container';
import SongCatalog from './components/SongCatalog';
import ViolinGuitarHero from './components/ViolinGuitarHero';
import { fetchSong } from './songs/songApi';

export default function App() {
    const [selectedSong, setSelectedSong] = useState(null);
    const [songData, setSongData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!selectedSong) return undefined;

        let active = true;
        setError('');
        fetchSong(selectedSong)
            .then((song) => {
                if (active) setSongData(song);
            })
            .catch((requestError) => {
                if (active) setError(requestError.message);
            });

        return () => {
            active = false;
        };
    }, [selectedSong]);

    if (songData) {
        return (
            <ViolinGuitarHero
                songName={songData.title}
                songData={songData}
                onBack={() => {
                    setSongData(null);
                    setSelectedSong(null);
                }}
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
                        Choose a song, then practice with Wiz Hank
                    </p>
                </div>

                {error && <p className="text-center text-danger">{error}</p>}
                <SongCatalog onSelectSong={setSelectedSong} />
            </Container>
        </div>
    );
}

