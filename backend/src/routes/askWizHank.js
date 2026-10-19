const { callWizHank } = require('../services/wizHankAI');

module.exports = async (req, res) => {
    try {
        const { prompt, learnerContext } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Missing prompt' });
        }

        // Call Wiz Hank AI via AWS Bedrock
        const wizHankResponse = await callWizHank(prompt, learnerContext || {});

        // Return structured response that the simulator can parse
        res.json({
            success: true,
            wizHank: wizHankResponse,
        });
    } catch (error) {
        console.error('Error in askWizHank route:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
};
