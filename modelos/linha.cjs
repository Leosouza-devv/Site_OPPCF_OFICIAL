'use strict';

const db = require('../database/db.cjs');
const queries = require('../database/queries.cjs');

const fields = ['nome', 'resumo', 'pdf_path', 'orientador', 'orientandos', 'objetivos'];

class Linha {
    static async create(data) {
        const [result] = await db.query(queries.createLinha, fields.map((field) => data[field]));
        return this.getByID(result.insertId);
    }

    static async list() {
        const [rows] = await db.query(queries.listLinhas);
        return rows;
    }

    static async getByID(id) {
        const [rows] = await db.query(queries.getLinhaByID, [id]);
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
