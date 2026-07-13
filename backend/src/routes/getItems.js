const db = require('../persistence');

module.exports = async (req, res) => {
    const signups = await db.getItems();
    res.send(signups);
};
