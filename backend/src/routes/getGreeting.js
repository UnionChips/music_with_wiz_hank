const GREETING = 'CDU Union Sign-up';

module.exports = async (req, res) => {
    res.send({
        greeting: GREETING,
    });
};
