const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const location = process.env.SQLITE_DB_LOCATION || '/etc/todos/todo.db';
let db;
const run = (sql, params = []) => new Promise((resolve, reject) => db.run(sql, params, function (err) { err ? reject(err) : resolve(this); }));
const all = (sql, params = []) => new Promise((resolve, reject) => db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows)));

async function init() {
    fs.mkdirSync(path.dirname(location), { recursive: true });
    await new Promise((resolve, reject) => { db = new sqlite3.Database(location, (err) => err ? reject(err) : resolve()); });
    await run('CREATE TABLE IF NOT EXISTS todo_items (id TEXT, name TEXT, address TEXT, phone TEXT, email TEXT, username TEXT, image TEXT)');
    await run(`CREATE TABLE IF NOT EXISTS songs (id TEXT PRIMARY KEY, instrument TEXT NOT NULL, title TEXT NOT NULL, short_title TEXT, composer TEXT, song_key TEXT, default_tempo INTEGER, description TEXT, time_signature TEXT, techniques_json TEXT, sections_json TEXT NOT NULL, notes_json TEXT NOT NULL, audio_json TEXT)`);
}
async function teardown() { return new Promise((resolve, reject) => db.close((err) => err ? reject(err) : resolve())); }
async function getItems() { return all('SELECT * FROM todo_items'); }
async function getItem(id) { const rows = await all('SELECT * FROM todo_items WHERE id=?', [id]); return rows[0]; }
async function storeItem(item) { await run('INSERT INTO todo_items VALUES (?,?,?,?,?,?,?)', [item.id,item.name,item.address,item.phone,item.email,item.username,item.image]); }
async function updateItem(id, item) { await run('UPDATE todo_items SET name=?,address=?,phone=?,email=?,username=?,image=? WHERE id=?', [item.name,item.address,item.phone,item.email,item.username,item.image,id]); }
async function removeItem(id) { await run('DELETE FROM todo_items WHERE id=?', [id]); }
async function upsertSong(song) { await run(`INSERT INTO songs VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET instrument=excluded.instrument,title=excluded.title,short_title=excluded.short_title,composer=excluded.composer,song_key=excluded.song_key,default_tempo=excluded.default_tempo,description=excluded.description,time_signature=excluded.time_signature,techniques_json=excluded.techniques_json,sections_json=excluded.sections_json,notes_json=excluded.notes_json,audio_json=excluded.audio_json`, [song.id,song.instrument,song.title,song.shortTitle,song.composer,song.key,song.defaultTempo,song.description,song.timeSignature,JSON.stringify(song.techniques || []),JSON.stringify(song.sections || []),JSON.stringify(song.notes || []),JSON.stringify(song.audio || null)]); }
async function removeSong(id) { await run('DELETE FROM songs WHERE id=?', [id]); }
async function getSongs(instrument) { const rows = await all(instrument ? 'SELECT * FROM songs WHERE instrument=? ORDER BY title' : 'SELECT * FROM songs ORDER BY title', instrument ? [instrument] : []); return rows.map(parseSong); }
async function getSong(id) { const rows = await all('SELECT * FROM songs WHERE id=?', [id]); return rows[0] ? parseSong(rows[0]) : undefined; }
function parseSong(row) { return { id:row.id,instrument:row.instrument,title:row.title,shortTitle:row.short_title,composer:row.composer,key:row.song_key,defaultTempo:row.default_tempo,description:row.description,timeSignature:row.time_signature,techniques:JSON.parse(row.techniques_json || '[]'),sections:JSON.parse(row.sections_json || '[]'),notes:JSON.parse(row.notes_json || '[]'),audio:JSON.parse(row.audio_json || 'null') }; }
module.exports = { init, teardown, getItems, getItem, storeItem, updateItem, removeItem, upsertSong, removeSong, getSongs, getSong };
