const db = require('../persistence');
const { v4: uuid } = require('uuid');

module.exports = async (req, res) => {
    const item = {
        id: uuid(),
        name: req.body.name,
        address: req.body.address,
        phone: req.body.phone,
        email: req.body.email,
        username: req.body.username || '',
        image: req.body.image || '',
    };

    await db.storeItem(item);
    res.send(item);
};
