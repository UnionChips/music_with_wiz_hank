const { callRobotiarWizard } = require('../services/robotiarWizard');

module.exports = async (req, res) => {
    try {
        const { prompt, guitarContext } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Missing prompt' });
        }

        // Call Robotiar Wizard AI via AWS Bedrock
        const wizardResponse = await callRobotiarWizard(prompt, guitarContext || {});

        // Return structured response for Robotiar hardware integration
        res.json({
            success: true,
            robotiar: wizardResponse,
        });
    } catch (error) {
        console.error('Error in teachRobotiar route:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
};
