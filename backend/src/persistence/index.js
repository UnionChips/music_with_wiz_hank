const { seedSongs } = require('../services/songDatabase');

const persistence = process.env.MYSQL_HOST ? require('./mysql') : require('./sqlite');

persistence.initializeSongs = async function initializeSongs() {
    await seedSongs(persistence);
};

module.exports = persistence;
