const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const location = process.env.SQLITE_DB_LOCATION || '/etc/todos/todo.db';

let db;

function init() {
    const dirName = require('path').dirname(location);
    if (!fs.existsSync(dirName)) {
        fs.mkdirSync(dirName, { recursive: true });
    }

    return new Promise((acc, rej) => {
        db = new sqlite3.Database(location, (err) => {
            if (err) return rej(err);

            if (process.env.NODE_ENV !== 'test')
                console.log(`Using sqlite database at ${location}`);

            db.run(
                'CREATE TABLE IF NOT EXISTS todo_items (id varchar(36), name varchar(255), address varchar(255), phone varchar(50), email varchar(255))',
                (err) => {
                    if (err) return rej(err);

                    db.all("PRAGMA table_info('todo_items')", (schemaErr, rows) => {
                        if (schemaErr) return rej(schemaErr);

                        const existingColumns = rows.map((row) => row.name);
                        const migrations = [];

                        if (!existingColumns.includes('address')) {
                            migrations.push(
                                'ALTER TABLE todo_items ADD COLUMN address varchar(255)',
                            );
                        }
                        if (!existingColumns.includes('phone')) {
                            migrations.push(
                                'ALTER TABLE todo_items ADD COLUMN phone varchar(50)',
                            );
                        }
                        if (!existingColumns.includes('email')) {
                            migrations.push(
                                'ALTER TABLE todo_items ADD COLUMN email varchar(255)',
                            );
                        }
                        if (!existingColumns.includes('username')) {
                            migrations.push(
                                'ALTER TABLE todo_items ADD COLUMN username varchar(100)',
                            );
                        }
                        if (!existingColumns.includes('image')) {
                            migrations.push(
                                'ALTER TABLE todo_items ADD COLUMN image text',
                            );
                        }

                        const applyMigration = (index) => {
                            if (index >= migrations.length) return acc();
                            db.run(migrations[index], (alterErr) => {
                                if (alterErr) return rej(alterErr);
                                applyMigration(index + 1);
                            });
                        };

                        applyMigration(0);
                    });
                },
            );
        });
    });
}

async function teardown() {
    return new Promise((acc, rej) => {
        db.close((err) => {
            if (err) rej(err);
            else acc();
        });
    });
}

async function getItems() {
    return new Promise((acc, rej) => {
        db.all('SELECT * FROM todo_items', (err, rows) => {
            if (err) return rej(err);
            acc(rows);
        });
    });
}

async function getItem(id) {
    return new Promise((acc, rej) => {
        db.all('SELECT * FROM todo_items WHERE id=?', [id], (err, rows) => {
            if (err) return rej(err);
            acc(rows[0]);
        });
    });
}

async function storeItem(item) {
    return new Promise((acc, rej) => {
        db.run(
            'INSERT INTO todo_items (id, name, address, phone, email, username, image) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
                item.id,
                item.name,
                item.address,
                item.phone,
                item.email,
                item.username,
                item.image,
            ],
            (err) => {
                if (err) return rej(err);
                acc();
            },
        );
    });
}

async function updateItem(id, item) {
    return new Promise((acc, rej) => {
        db.run(
            'UPDATE todo_items SET name=?, address=?, phone=?, email=?, username=?, image=? WHERE id = ?',
            [
                item.name,
                item.address,
                item.phone,
                item.email,
                item.username,
                item.image,
                id,
            ],
            (err) => {
                if (err) return rej(err);
                acc();
            },
        );
    });
}

async function removeItem(id) {
    return new Promise((acc, rej) => {
        db.run('DELETE FROM todo_items WHERE id = ?', [id], (err) => {
            if (err) return rej(err);
            acc();
        });
    });
}

module.exports = {
    init,
    teardown,
    getItems,
    getItem,
    storeItem,
    updateItem,
    removeItem,
};
