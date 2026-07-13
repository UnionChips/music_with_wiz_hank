const db = require('../persistence');

module.exports = async (req, res) => {
    await db.updateItem(req.params.id, {
        name: req.body.name,
        address: req.body.address,
        phone: req.body.phone,
        email: req.body.email,
        username: req.body.username || '',
        image: req.body.image || '',
    });
    const item = await db.getItem(req.params.id);
    res.send(item);
};
