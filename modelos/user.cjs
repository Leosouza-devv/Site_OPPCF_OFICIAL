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

    static async listForAdmin() {
        const [rows] = await db.query('SELECT u.id_usuario, u.nome, u.email, u.nivel_acesso, u.id_linha_admin, u.ativo, l.nome AS linha_nome FROM usuarios u LEFT JOIN linhas l ON l.id_linha = u.id_linha_admin ORDER BY u.nivel_acesso DESC, u.nome');
        return rows;
    }

    static async setAccess(id, nivel, lineId) {
        const [result] = await db.query('UPDATE usuarios SET nivel_acesso = ?, id_linha_admin = ? WHERE id_usuario = ?', [nivel, lineId, id]);
        return result.affectedRows > 0;
    }

    static async lineAdminExists(lineId, exceptUserId) {
        const [rows] = await db.query('SELECT id_usuario FROM usuarios WHERE id_linha_admin = ? AND id_usuario <> ? LIMIT 1', [lineId, exceptUserId]);
        return Boolean(rows[0]);
    }

    static async setActive(id, active) {
        const [result] = await db.query('UPDATE usuarios SET ativo = ? WHERE id_usuario = ?', [active ? 1 : 0, id]);
        return result.affectedRows > 0;
    }
}

module.exports = Usuario;
