import { useEffect } from 'react';
import ConnectViotin from './ConnectViotin.jsx';
import { useViotin } from '../viotin/useViotin.js';

export default function ViotinLessonBridge({ activeNote, nextNote }) {
    const { source, setMode, setLessonTarget, pitch, preview, connected } =
        useViotin();
    const chosen =
        activeNote?.pitch && activeNote.pitch !== 'rest'
            ? activeNote
            : nextNote;
    const pitchName =
        chosen?.pitch && chosen.pitch !== 'rest' ? chosen.pitch : '';
    const studioString = chosen?.string;

    useEffect(() => {
        if (source === 'none') return;
        setMode('lesson');
    }, [source, setMode]);

    useEffect(() => {
        if (source === 'none') return;
        if (!pitchName) {
            setLessonTarget(null);
            return;
        }
        setLessonTarget({ pitch: pitchName, studioString });
    }, [source, pitchName, studioString, setLessonTarget]);

    const heard = pitch?.valid
        ? `${pitch.note} (${pitch.cents > 0 ? '+' : ''}${pitch.cents} cents)`
        : 'nothing yet';

    return (
        <section
            aria-label="Hank's Viotin"
            onClick={(event) => event.stopPropagation()}
            style={{
                background: '#1b2433',
                color: '#f7f5f2',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: 8,
                padding: '12px 14px',
            }}
        >
            <div style={{ fontWeight: 800, color: '#f5e6b8', marginBottom: 8 }}>
                Hank&apos;s Viotin
            </div>
            <ConnectViotin />
            {connected && (
                <p style={{ margin: '10px 0 0' }}>
                    Hearing {heard}. Lesson light: {pitchName || 'no target'}.
                    {preview ? ` The fingerboard LED is ${preview.name}.` : ''}
                </p>
            )}
        </section>
    );
}
