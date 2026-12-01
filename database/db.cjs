'use strict';

const mysql = require('mysql2/promise');

const dbConfig = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || process.env.DB_PASS,
    database: process.env.DB_NAME || process.env.DB,
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 5,
    queueLimit: 0
};

let pool;

function getPool() {
    if (!dbConfig.host || !dbConfig.user || !dbConfig.password || !dbConfig.database) {
        throw new Error('A configuração do banco de dados está incompleta.');
    }
    if (!pool) pool = mysql.createPool(dbConfig);
    return pool;
}

async function query(sql, params = []) {
    return getPool().execute(sql, params);
}

async function close() {
    if (!pool) return;
    const currentPool = pool;
    pool = undefined;
    await currentPool.end();
}

async function checkConnection() {
    await getPool().query('SELECT 1');
}

module.exports = { query, close, checkConnection };
