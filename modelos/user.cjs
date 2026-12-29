'use strict';

const db = require('../database/db.cjs');
const queries = require('../database/queries.cjs');

class Usuario {
    static async create({ nome, email, data_nascimento, senha_hash, cidade, perfil = null }) {
        const [result] = await db.query(queries.createUser, [nome, email, data_nascimento, senha_hash, cidade, perfil]);
        return this.getByID(result.insertId);
    }

    static async getByName(nome) {
        const [rows] = await db.query(queries.getUserByName, [nome]);
        return rows[0] || null;
    }

    static async getByEmail(email) {
        const [rows] = await db.query(queries.getUserByEmail, [email]);
        return rows[0] || null;
    }

    static async getByID(id) {
        const [rows] = await db.query(queries.getUserByID, [id]);
        return rows[0] || null;
    }
}

module.exports = Usuario;
