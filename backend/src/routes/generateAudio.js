const { MAXAudioBridge } = require('../services/maxAudioBridge');

const maxBridge = new MAXAudioBridge();

module.exports = async (req, res) => {
    try {
        const { exercise, type } = req.body;

        if (!exercise) {
            return res.status(400).json({ error: 'Missing exercise data' });
        }

        if (!['viotin', 'guitar'].includes(type)) {
            return res.status(400).json({ error: 'Type must be viotin or guitar' });
        }

        let audioBuffer;

        if (type === 'viotin') {
            audioBuffer = await maxBridge.generateViotinExercise(exercise);
        } else if (type === 'guitar') {
            audioBuffer = await maxBridge.generateGuitarExercise(exercise);
        }

        // Send as audio/wav
        res.set('Content-Type', 'audio/wav');
        res.set('Content-Length', audioBuffer.length);
        res.send(audioBuffer);
    } catch (error) {
        console.error('Error in generateAudio route:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
};

