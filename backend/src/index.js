const express = require('express');
const app = express();
const db = require('./persistence');
const getGreeting = require('./routes/getGreeting');
const getItems = require('./routes/getItems');
const addItem = require('./routes/addItem');
const updateItem = require('./routes/updateItem');
const deleteItem = require('./routes/deleteItem');
const askWizHank = require('./routes/askWizHank');
const teachRobotiar = require('./routes/teachRobotiar');
const generateAudio = require('./routes/generateAudio');
const { getSongs, getSongById, getSongSection } = require('./routes/songs');
const requestSong = require('./routes/requestSong');

// Larger limit so signup profile images (base64 data URLs) can be stored
app.use(express.json({ limit: '5mb' }));
app.use(express.static(__dirname + '/static'));

// Enable CORS for Flutter Web, Chrome, and local clients
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.locals.db = db;

app.get('/api/greeting', getGreeting);
app.get('/api/signups', getItems);
app.post('/api/signups', addItem);
app.put('/api/signups/:id', updateItem);
app.delete('/api/signups/:id', deleteItem);
app.post('/api/wiz-hank', askWizHank);
app.post('/api/robotiar-wizard', teachRobotiar);
app.post('/api/generate-audio', generateAudio);
app.get('/api/songs', getSongs);
app.get('/api/songs/:id', getSongById);
app.get('/api/songs/:id/sections/:sectionId', getSongSection);
app.post('/api/song-request', requestSong);

db.init()
    .then(() => db.initializeSongs())
    .then(() => {
        app.listen(3000, () => console.log('Listening on port 3000'));
    })
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });

const gracefulShutdown = () => {
    db.teardown()
        .catch(() => {})
        .then(() => process.exit());
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
process.on('SIGUSR2', gracefulShutdown); // Sent by nodemon
