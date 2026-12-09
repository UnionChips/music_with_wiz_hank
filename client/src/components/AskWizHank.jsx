import { useState } from 'react';
import { useViotin } from '../viotin/useViotin.js';

const SERVER_NOTE = "Wiz Hank's tutor needs the full studio server.";

export default function AskWizHank({ song, section }) {
    const [prompt, setPrompt] = useState('');
    const [asking, setAsking] = useState(false);
    const [answer, setAnswer] = useState(null);
    const [error, setError] = useState(
        import.meta.env.VITE_STATIC === 'true' ? SERVER_NOTE : '',
    );
    const viotin = useViotin();
    const heard = viotin.pitch?.valid
        ? `${viotin.pitch.note} (${viotin.pitch.cents > 0 ? '+' : ''}${viotin.pitch.cents} cents)`
        : '';

    const practicing = song?.title
        ? `${song.title}${section?.title ? ` — ${section.title}` : ''}`
        : 'this lesson';

    const ask = async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const question = prompt.trim();
        if (!question || asking) return;

        if (import.meta.env.VITE_STATIC === 'true') {
            setAnswer(null);
            setError(SERVER_NOTE);
            return;
        }

        setAsking(true);
        setError('');
        try {
            const response = await fetch('/api/wiz-hank', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: question,
                    songId: song?.id || null,
                    sectionId: section?.id || null,
                    learnerContext: {
                        instrument: song?.instrument || 'viotin',
                        skill_level: 'beginner',
                        viotin: {
                            source: viotin.source,
                            playedNote: viotin.pitch?.valid
                                ? {
                                      note: viotin.pitch.note,
                                      frequencyHz: Number(
                                          viotin.pitch.frequencyHz.toFixed(2),
                                      ),
                                      cents: viotin.pitch.cents,
                                      confidence: viotin.pitch.confidence,
                                      inTune: viotin.pitch.inTune,
                                  }
                                : null,
                            targetNote: viotin.target?.pitch || null,
                        },
                    },
                }),
            });
            let data = null;
            try {
                data = await response.json();
            } catch {
                data = null;
            }
            if (!response.ok || !data?.wizHank) {
                throw new Error(data?.error || SERVER_NOTE);
            }
            setAnswer(data.wizHank);
        } catch (requestError) {
            setAnswer(null);
            const offline = requestError instanceof TypeError;
            setError(
                offline ? SERVER_NOTE : requestError.message || SERVER_NOTE,
            );
        } finally {
            setAsking(false);
        }
    };

    return (
        <section
            aria-label="Ask Wiz Hank"
            onClick={(event) => event.stopPropagation()}
            style={{
                backgroundColor: '#f7efe0',
                color: '#3a2a16',
                border: '1px solid #b58b55',
                borderRadius: '8px',
                padding: '14px 16px',
                boxShadow: '0 10px 30px -16px rgba(0,0,0,0.45)',
            }}
        >
            <form
                onSubmit={ask}
                style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                }}
            >
                <div style={{ minWidth: '180px' }}>
                    <div style={{ fontWeight: 800, letterSpacing: '0.04em' }}>
                        Ask Wiz Hank
                    </div>
                    <div style={{ fontSize: '13px', color: '#6b4e2e' }}>
                        Practicing: {practicing}
                    </div>
                    {heard && (
                        <div style={{ fontSize: '13px', color: '#6b4e2e' }}>
                            Viotin hears {heard}
                        </div>
                    )}
                </div>
                <label
                    htmlFor="ask-wiz-hank"
                    style={{
                        position: 'absolute',
                        width: '1px',
                        height: '1px',
                        overflow: 'hidden',
                    }}
                >
                    Question for Wiz Hank
                </label>
                <input
                    id="ask-wiz-hank"
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    placeholder="Ask about this song or section..."
                    style={{
                        flex: '1 1 240px',
                        minWidth: '200px',
                        padding: '10px 12px',
                        borderRadius: '6px',
                        border: '1px solid #c4a574',
                        font: 'inherit',
                    }}
                />
                <button
                    type="submit"
                    disabled={asking}
                    style={{
                        padding: '10px 18px',
                        backgroundColor: '#198754',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 800,
                        cursor: asking ? 'wait' : 'pointer',
                    }}
                >
                    {asking ? 'Asking...' : 'Ask'}
                </button>
            </form>
            {error && (
                <p style={{ margin: '10px 0 0', color: '#9b1c1c' }}>{error}</p>
            )}
            {answer && (
                <div style={{ marginTop: '12px' }}>
                    <p style={{ margin: '0 0 8px', fontSize: '17px' }}>
                        {answer.speech}
                    </p>
                    {answer.exercise && (
                        <p style={{ margin: '0 0 8px', fontSize: '14px' }}>
                            <strong>{answer.exercise.title}.</strong>{' '}
                            {answer.exercise.description}{' '}
                            {answer.exercise.fingering
                                ? `Fingering: ${String(answer.exercise.fingering).replace(/[.]+$/, '')}. `
                                : ''}
                            {answer.exercise.focus_area
                                ? `Focus: ${String(answer.exercise.focus_area).replace(/[.]+$/, '')}.`
                                : ''}
                        </p>
                    )}
                    {answer.encouragement && (
                        <p
                            style={{
                                margin: 0,
                                fontWeight: 700,
                                color: '#6b4e2e',
                            }}
                        >
                            {answer.encouragement}
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
