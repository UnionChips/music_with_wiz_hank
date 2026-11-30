const { callWizHank } = require('../services/wizHankAI');

module.exports = async (req, res) => {
    try {
        const { prompt, learnerContext, songId, sectionId } = req.body || {};

        if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
            return res.status(400).json({ error: 'Missing prompt' });
        }

        const context = {
            ...(learnerContext || {}),
            songId: songId || (learnerContext && learnerContext.songId) || null,
            sectionId:
                sectionId ||
                (learnerContext && learnerContext.sectionId) ||
                null,
        };

        const wizHankResponse = await callWizHank(prompt.trim(), context);

        res.json({
            success: true,
            configured: wizHankResponse.configured !== false,
            wizHank: wizHankResponse,
        });
    } catch (error) {
        console.error('Error in askWizHank route:', error);
        res.status(500).json({
            success: false,
            error: 'Wiz Hank could not answer just now. Please try again.',
        });
    }
};
