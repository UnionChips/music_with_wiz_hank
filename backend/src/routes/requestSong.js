const { callWizHank } = require('../services/wizHankAI');
const { findSong } = require('../services/songCatalog');

const localParameters = (song, instrument, skillLevel, style) => ({
    speech: `I found ${song.title}. Start with the verified song notes, then practice one section at a time.`,
    exercise: {
        title: song.title,
        description: song.description,
        fingering: instrument === 'guitar' ? 'Use the LED fret positions shown by the song data.' : 'Use the finger and string positions shown by the song data.',
        tempo_bpm: song.defaultTempo,
        key: song.key,
        duration_bars: Math.max(1, Math.ceil(song.notes.length / 4)),
        focus_area: style || 'accuracy and steady timing',
        skill_level: skillLevel || 'beginner',
    },
    encouragement: 'Practice slowly first, then increase the tempo when each section feels secure.',
});

const hasAwsCredentials = () => {
    const accessKey = process.env.AWS_ACCESS_KEY_ID || '';
    const secretKey = process.env.AWS_SECRET_ACCESS_KEY || '';
    return accessKey && secretKey && !accessKey.includes('your_') && !secretKey.includes('your_');
};

module.exports = async (req, res) => {
    try {
        const { song, instrument, skillLevel, style } = req.body;
        if (!song) return res.status(400).json({ error: 'Missing song request' });

        const match = findSong(song, instrument);
        const prompt = match
            ? `Prepare the existing song "${match.title}" as a lesson. Do not rewrite its verified notes. Return teaching parameters only.`
            : `The user requested the song "${song}". Create a safe lesson plan and structured parameters. Do not claim exact copyrighted notes unless verified.`;
        if (match && !hasAwsCredentials()) {
            return res.json({ success: true, source: 'local-song-data', matchedSong: { id: match.id, title: match.title }, wizHank: localParameters(match, instrument, skillLevel, style) });
        }

        if (!hasAwsCredentials()) {
            return res.json({
                success: true,
                source: 'needs-ai-credentials',
                matchedSong: null,
                message: 'This song is not in the verified library yet. Add valid AWS Bedrock credentials to let Wiz Hank prepare its lesson parameters.',
                wizHank: {
                    speech: `I can prepare ${song} after AWS Bedrock is connected. I will not invent the exact notes.`,
                    exercise: {
                        title: song,
                        description: 'AI transcription and lesson parameters are pending AWS Bedrock access.',
                        fingering: 'Pending verified song data',
                        tempo_bpm: 80,
                        key: 'Pending verification',
                        duration_bars: 4,
                        focus_area: style || 'song transcription',
                        skill_level: skillLevel || 'beginner',
                    },
                    encouragement: 'Connect AWS Bedrock, then ask again to generate a verified lesson plan.',
                },
            });
        }

        const response = await callWizHank(prompt, { instrument: instrument || 'viotin', skillLevel: skillLevel || 'beginner', style: style || 'first position', matchedSongId: match?.id || null });

        res.json({ success: true, matchedSong: match ? { id: match.id, title: match.title } : null, wizHank: response });
    } catch (error) {
        console.error('Error in song request route:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
