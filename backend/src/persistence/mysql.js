const waitPort = require('wait-port');
const fs = require('fs');
const mysql = require('mysql2');

const {
    MYSQL_HOST: HOST,
    MYSQL_HOST_FILE: HOST_FILE,
    MYSQL_USER: USER,
    MYSQL_USER_FILE: USER_FILE,
    MYSQL_PASSWORD: PASSWORD,
    MYSQL_PASSWORD_FILE: PASSWORD_FILE,
    MYSQL_DB: DB,
    MYSQL_DB_FILE: DB_FILE,
} = process.env;

let pool;

async function init() {
    const host = HOST_FILE ? fs.readFileSync(HOST_FILE) : HOST;
    const user = USER_FILE ? fs.readFileSync(USER_FILE) : USER;
    const password = PASSWORD_FILE ? fs.readFileSync(PASSWORD_FILE) : PASSWORD;
    const database = DB_FILE ? fs.readFileSync(DB_FILE) : DB;

    await waitPort({
        host,
        port: 3306,
        timeout: 10000,
        waitForDns: true,
    });

    pool = mysql.createPool({
        connectionLimit: 5,
        host,
        user,
        password,
        database,
        charset: 'utf8mb4',
    });

    const ensureColumn = (column) => {
        return new Promise((columnAcc, columnRej) => {
            pool.query(
                `SHOW COLUMNS FROM todo_items LIKE ?`,
                [column.name],
                (columnErr, rows) => {
                    if (columnErr) return columnRej(columnErr);
                    if (rows.length > 0) return columnAcc();

                    pool.query(
                        `ALTER TABLE todo_items ADD COLUMN ${column.name} ${column.type}`,
                        (alterErr) => {
                            if (alterErr) return columnRej(alterErr);
                            columnAcc();
                        },
                    );
                },
            );
        });
    };

    return new Promise((acc, rej) => {
        pool.query(
            'CREATE TABLE IF NOT EXISTS todo_items (id varchar(36), name varchar(255), address varchar(255), phone varchar(50), email varchar(255)) DEFAULT CHARSET utf8mb4',
            async (err) => {
                if (err) return rej(err);

                try {
                    await ensureColumn({ name: 'address', type: 'varchar(255)' });
                    await ensureColumn({ name: 'phone', type: 'varchar(50)' });
                    await ensureColumn({ name: 'email', type: 'varchar(255)' });
                    await ensureColumn({ name: 'username', type: 'varchar(100)' });
                    await ensureColumn({ name: 'image', type: 'mediumtext' });
                    console.log(`Connected to mysql db at host ${HOST}`);
                    acc();
                } catch (migrateErr) {
                    rej(migrateErr);
                }
            },
        );
    });
}

async function teardown() {
    return new Promise((acc, rej) => {
        pool.end((err) => {
            if (err) rej(err);
            else acc();
        });
    });
}

async function getItems() {
    return new Promise((acc, rej) => {
        pool.query('SELECT * FROM todo_items', (err, rows) => {
            if (err) return rej(err);
            acc(rows);
        });
    });
}

async function getItem(id) {
    return new Promise((acc, rej) => {
        pool.query('SELECT * FROM todo_items WHERE id=?', [id], (err, rows) => {
            if (err) return rej(err);
            acc(rows[0]);
        });
    });
}

async function storeItem(item) {
    return new Promise((acc, rej) => {
        pool.query(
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
        pool.query(
            'UPDATE todo_items SET name=?, address=?, phone=?, email=?, username=?, image=? WHERE id=?',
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
        pool.query('DELETE FROM todo_items WHERE id = ?', [id], (err) => {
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
