'use strict';

const db = require('../database/db.cjs');
const queries = require('../database/queries.cjs');
const fields = ['tipo', 'titulo', 'autores', 'resumo', 'abstract', 'pdf_path', 'id_linha'];

class Publicacao {
    static async create(data) {
        const [result] = await db.query(queries.createPublicacao, fields.map((field) => data[field]));
        return this.getByID(result.insertId);
    }

    static async list() {
        const [rows] = await db.query(queries.listPublicacoes);
        return rows;
    }

    static async getByID(id) {
        const [rows] = await db.query(queries.getPublicacaoByID, [id]);
        return rows[0] || null;
    }

    static async listByLinha(id) {
        const [rows] = await db.query(queries.listPublicacoesByLinha, [id]);
        return rows;
    }

    static async update(id, data) {
        await db.query(queries.updatePublicacao, [...fields.map((field) => data[field]), id]);
        return this.getByID(id);
    }

    static async delete(id) {
        const [result] = await db.query(queries.deletePublicacao, [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Publicacao;
