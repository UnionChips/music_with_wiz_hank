import { useEffect, useRef, useState } from 'react';
import { speechHoldMs } from '../songs/hankTalking';

const SERVER_NOTE = "Wiz Hank's tutor needs the full studio server.";

export default function AskWizHank({ song, section, onTalkingChange }) {
    const [prompt, setPrompt] = useState('');
    const [asking, setAsking] = useState(false);
    const [speaking, setSpeaking] = useState(false);
    const [answer, setAnswer] = useState(null);
    const [error, setError] = useState(
        import.meta.env.VITE_STATIC === 'true' ? SERVER_NOTE : '',
    );
    const holdTimerRef = useRef(null);

    const cancelSpeech = () => {
        if (holdTimerRef.current) {
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
        }
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    };

    const speakAnswer = (wizHank) => {
        const speech = [wizHank?.speech, wizHank?.encouragement]
            .filter(Boolean)
            .join(' ');
        cancelSpeech();
        if (!speech) {
            setSpeaking(false);
            return;
        }
        setSpeaking(true);
        const finish = () => {
            if (holdTimerRef.current) {
                clearTimeout(holdTimerRef.current);
                holdTimerRef.current = null;
            }
            setSpeaking(false);
        };
        if (typeof window !== 'undefined' && window.speechSynthesis && window.SpeechSynthesisUtterance) {
            const utterance = new window.SpeechSynthesisUtterance(speech);
            utterance.onend = finish;
            utterance.onerror = finish;
            window.speechSynthesis.speak(utterance);
            holdTimerRef.current = setTimeout(finish, speechHoldMs(speech) + 4000);
            return;
        }
        holdTimerRef.current = setTimeout(finish, speechHoldMs(speech));
    };

    useEffect(() => {
        onTalkingChange?.(asking || speaking);
    }, [asking, speaking, onTalkingChange]);

    useEffect(() => () => cancelSpeech(), []);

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
            speakAnswer(data.wizHank);
        } catch (requestError) {
            setAnswer(null);
            const offline = requestError instanceof TypeError;
            setError(offline ? SERVER_NOTE : requestError.message || SERVER_NOTE);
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
            <form onSubmit={ask} style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ minWidth: '180px' }}>
                    <div style={{ fontWeight: 800, letterSpacing: '0.04em' }}>Ask Wiz Hank</div>
                    <div style={{ fontSize: '13px', color: '#6b4e2e' }}>Practicing: {practicing}</div>
                </div>
                <label htmlFor="ask-wiz-hank" style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden' }}>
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
            {(asking || speaking) && (
                <p
                    data-testid="hank-speaking"
                    aria-live="polite"
                    style={{ margin: '10px 0 0', fontWeight: 800, color: '#6b4e2e' }}
                >
                    {asking ? 'Wiz Hank is thinking...' : 'Wiz Hank is speaking...'}
                </p>
            )}
            {error && <p style={{ margin: '10px 0 0', color: '#9b1c1c' }}>{error}</p>}
            {answer && (
                <div style={{ marginTop: '12px' }}>
                    <p style={{ margin: '0 0 8px', fontSize: '17px' }}>{answer.speech}</p>
                    {answer.exercise && (
                        <p style={{ margin: '0 0 8px', fontSize: '14px' }}>
                            <strong>{answer.exercise.title}.</strong> {answer.exercise.description}{' '}
                            {answer.exercise.fingering
                                ? `Fingering: ${String(answer.exercise.fingering).replace(/[.]+$/, '')}. `
                                : ''}
                            {answer.exercise.focus_area
                                ? `Focus: ${String(answer.exercise.focus_area).replace(/[.]+$/, '')}.`
                                : ''}
                        </p>
                    )}
                    {answer.encouragement && (
                        <p style={{ margin: 0, fontWeight: 700, color: '#6b4e2e' }}>{answer.encouragement}</p>
                    )}
                </div>
            )}
        </section>
    );
}
