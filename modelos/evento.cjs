'use strict';

const db = require('../database/db.cjs');

class Evento {
    static async list() {
        const [rows] = await db.query('SELECT id_evento, titulo, descricao, data_evento, horario, local_evento AS local, link FROM eventos ORDER BY data_evento, horario, id_evento');
        return rows;
    }

    static async create(data) {
        const [result] = await db.query('INSERT INTO eventos (titulo, descricao, data_evento, horario, local_evento, link) VALUES (?, ?, ?, ?, ?, ?)', [data.titulo, data.descricao, data.data_evento, data.horario, data.local, data.link]);
        const [rows] = await db.query('SELECT id_evento, titulo, descricao, data_evento, horario, local_evento AS local, link FROM eventos WHERE id_evento = ?', [result.insertId]);
        return rows[0];
    }

    static async update(id, data) {
        const [result] = await db.query('UPDATE eventos SET titulo = ?, descricao = ?, data_evento = ?, horario = ?, local_evento = ?, link = ? WHERE id_evento = ?', [data.titulo, data.descricao, data.data_evento, data.horario, data.local, data.link, id]);
        if (!result.affectedRows) return null;
        const [rows] = await db.query('SELECT id_evento, titulo, descricao, data_evento, horario, local_evento AS local, link FROM eventos WHERE id_evento = ?', [id]);
        return rows[0] || null;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM eventos WHERE id_evento = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Evento;
