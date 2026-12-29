'use strict';

const db = require('../database/db.cjs');
const queries = require('../database/queries.cjs');

const fields = ['nome', 'resumo', 'pdf_path', 'orientador', 'orientandos', 'objetivos', 'imagem_url', 'status'];

class Linha {
    static async create(data) {
        const [result] = await db.query(queries.createLinha, fields.map((field) => data[field]));
        return this.getByID(result.insertId);
    }

    static async list({ publishedOnly = false } = {}) {
        const [rows] = await db.query(`SELECT id_linha, nome, resumo, pdf_path, orientador, orientandos, objetivos, imagem_url, status FROM linhas ${publishedOnly ? "WHERE status = 'publicado'" : ''} ORDER BY nome, id_linha`);
        return rows;
    }

    static async getByID(id, { publishedOnly = false } = {}) {
        const [rows] = await db.query(`SELECT id_linha, nome, resumo, pdf_path, orientador, orientandos, objetivos, imagem_url, status FROM linhas WHERE id_linha = ? ${publishedOnly ? "AND status = 'publicado'" : ''} LIMIT 1`, [id]);
        return rows[0] || null;
    }

    static async update(id, data) {
        await db.query(queries.updateLinha, [...fields.map((field) => data[field]), id]);
        return this.getByID(id);
    }

    static async delete(id) {
        const [result] = await db.query(queries.deleteLinha, [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Linha;
