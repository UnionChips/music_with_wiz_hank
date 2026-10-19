const waitPort = require('wait-port');
const fs = require('fs');
const mysql = require('mysql2');

const HOST = process.env.MYSQL_HOST;
const USER = process.env.MYSQL_USER;
const PASSWORD = process.env.MYSQL_PASSWORD;
const DB = process.env.MYSQL_DB;
let pool;

const query = (sql, params = []) => new Promise((resolve, reject) => {
    pool.query(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
});

async function init() {
    await waitPort({ host: HOST, port: 3306, timeout: 10000, waitForDns: true });
    pool = mysql.createPool({ connectionLimit: 5, host: HOST, user: USER, password: PASSWORD, database: DB, charset: 'utf8mb4' });
    await query('CREATE TABLE IF NOT EXISTS todo_items (id varchar(36), name varchar(255), address varchar(255), phone varchar(50), email varchar(255), username varchar(100), image mediumtext) DEFAULT CHARSET utf8mb4');
    await query(`CREATE TABLE IF NOT EXISTS songs (
        id varchar(100) PRIMARY KEY, instrument varchar(30) NOT NULL, title varchar(255) NOT NULL,
        short_title varchar(255), composer varchar(255), song_key varchar(100), default_tempo int,
        description text, time_signature varchar(20), techniques_json json, sections_json json NOT NULL,
        notes_json json NOT NULL, audio_json json, updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) DEFAULT CHARSET utf8mb4`);
    console.log(`Connected to mysql db at host ${HOST}`);
}

async function teardown() { return new Promise((resolve, reject) => pool.end((err) => (err ? reject(err) : resolve()))); }
async function getItems() { return query('SELECT * FROM todo_items'); }
async function getItem(id) { const rows = await query('SELECT * FROM todo_items WHERE id=?', [id]); return rows[0]; }
async function storeItem(item) { await query('INSERT INTO todo_items (id,name,address,phone,email,username,image) VALUES (?,?,?,?,?,?,?)', [item.id,item.name,item.address,item.phone,item.email,item.username,item.image]); }
async function updateItem(id, item) { await query('UPDATE todo_items SET name=?,address=?,phone=?,email=?,username=?,image=? WHERE id=?', [item.name,item.address,item.phone,item.email,item.username,item.image,id]); }
async function removeItem(id) { await query('DELETE FROM todo_items WHERE id=?', [id]); }

async function upsertSong(song) {
    await query(`INSERT INTO songs (id,instrument,title,short_title,composer,song_key,default_tempo,description,time_signature,techniques_json,sections_json,notes_json,audio_json)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE instrument=VALUES(instrument),title=VALUES(title),short_title=VALUES(short_title),composer=VALUES(composer),song_key=VALUES(song_key),default_tempo=VALUES(default_tempo),description=VALUES(description),time_signature=VALUES(time_signature),techniques_json=VALUES(techniques_json),sections_json=VALUES(sections_json),notes_json=VALUES(notes_json),audio_json=VALUES(audio_json)`,
        [song.id,song.instrument,song.title,song.shortTitle,song.composer,song.key,song.defaultTempo,song.description,song.timeSignature,JSON.stringify(song.techniques || []),JSON.stringify(song.sections || []),JSON.stringify(song.notes || []),JSON.stringify(song.audio || null)]);
}
async function removeSong(id) { await query('DELETE FROM songs WHERE id=?', [id]); }
async function getSongs(instrument) { const rows = await query(instrument ? 'SELECT * FROM songs WHERE instrument=? ORDER BY title' : 'SELECT * FROM songs ORDER BY title', instrument ? [instrument] : []); return rows.map(parseSong); }
async function getSong(id) { const rows = await query('SELECT * FROM songs WHERE id=?', [id]); return rows[0] ? parseSong(rows[0]) : undefined; }
function parseJson(value, fallback) {
    if (value == null) return fallback;
    return typeof value === 'string' ? JSON.parse(value) : value;
}

function parseSong(row) {
    return {
        id: row.id,
        instrument: row.instrument,
        title: row.title,
        shortTitle: row.short_title,
        composer: row.composer,
        key: row.song_key,
        defaultTempo: row.default_tempo,
        description: row.description,
        timeSignature: row.time_signature,
        techniques: parseJson(row.techniques_json, []),
        sections: parseJson(row.sections_json, []),
        notes: parseJson(row.notes_json, []),
        audio: parseJson(row.audio_json, null),
    };
}

module.exports = { init, teardown, getItems, getItem, storeItem, updateItem, removeItem, upsertSong, removeSong, getSongs, getSong };
