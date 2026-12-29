'use strict';

const mysql = require('mysql2/promise');

const config = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: 'utf8mb4',
    waitForConnections: true,
    dateStrings: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 5,
    queueLimit: 0
};

let pool;

function getPool() {
    const missing = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'].filter((name) => !process.env[name]);
    if (missing.length) {
        throw new Error(`Configuração MySQL ausente: ${missing.join(', ')}.`);
    }
    if (!pool) pool = mysql.createPool(config);
    return pool;
}

async function query(sql, params = []) {
    return getPool().execute(sql, params);
}

async function checkConnection() {
    await getPool().query('SELECT 1');
}

async function close() {
    if (!pool) return;
    const activePool = pool;
    pool = undefined;
    await activePool.end();
}

module.exports = { query, checkConnection, close };
