'use strict';

const db = require('../database/db.cjs');

class Evento {
    static async getByID(id) {
        const [rows] = await db.query('SELECT id_evento, titulo, status FROM eventos WHERE id_evento = ? LIMIT 1', [id]);
        return rows[0] || null;
    }

    static async list({ publishedOnly = false } = {}) {
        const [rows] = await db.query(`SELECT id_evento, titulo, descricao, data_evento, horario, local_evento AS local, link, organizacao, participantes, imagem_url, status FROM eventos ${publishedOnly ? "WHERE status = 'publicado'" : ''} ORDER BY data_evento, horario, id_evento`);
        return rows;
    }

    static async create(data) {
        const [result] = await db.query('INSERT INTO eventos (titulo, descricao, data_evento, horario, local_evento, link, organizacao, participantes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [data.titulo, data.descricao, data.data_evento, data.horario, data.local, data.link, data.organizacao, data.participantes, data.status]);
        const [rows] = await db.query('SELECT id_evento, titulo, descricao, data_evento, horario, local_evento AS local, link, organizacao, participantes, imagem_url, status FROM eventos WHERE id_evento = ?', [result.insertId]);
        return rows[0];
    }

    static async update(id, data) {
        const [result] = await db.query('UPDATE eventos SET titulo = ?, descricao = ?, data_evento = ?, horario = ?, local_evento = ?, link = ?, organizacao = ?, participantes = ?, status = ? WHERE id_evento = ?', [data.titulo, data.descricao, data.data_evento, data.horario, data.local, data.link, data.organizacao, data.participantes, data.status, id]);
        if (!result.affectedRows) return null;
        const [rows] = await db.query('SELECT id_evento, titulo, descricao, data_evento, horario, local_evento AS local, link, organizacao, participantes, imagem_url, status FROM eventos WHERE id_evento = ?', [id]);
        return rows[0] || null;
    }

    static async images(id, { publishedOnly = false } = {}) {
        if (publishedOnly) {
            const [rows] = await db.query("SELECT i.id_imagem, i.id_evento, i.caminho, i.mime_type, i.tamanho_bytes, i.criado_em FROM evento_imagens i JOIN eventos e ON e.id_evento=i.id_evento WHERE i.id_evento = ? AND e.status = 'publicado' ORDER BY i.criado_em DESC, i.id_imagem DESC", [id]);
            return rows;
        }
        const [rows] = await db.query('SELECT id_imagem, id_evento, caminho, nome_original, nome_armazenado, mime_type, tamanho_bytes, enviado_por, criado_em FROM evento_imagens WHERE id_evento = ? ORDER BY criado_em DESC, id_imagem DESC', [id]);
        return rows;
    }

    static async addImage(id, image, userId) {
        const [result] = await db.query('INSERT INTO evento_imagens (id_evento, caminho, nome_original, nome_armazenado, mime_type, tamanho_bytes, enviado_por) VALUES (?, ?, ?, ?, ?, ?, ?)', [id, image.caminho, image.nome_original, image.nome_armazenado, image.mime_type, image.tamanho_bytes, userId]);
        await db.query('UPDATE eventos SET imagem_url = ? WHERE id_evento = ? AND imagem_url IS NULL', [image.caminho, id]);
        return { id_imagem: result.insertId, id_evento: id, ...image, enviado_por: userId };
    }

    static async getImage(id, imageId) {
        const [rows] = await db.query('SELECT id_imagem, id_evento, caminho, nome_armazenado FROM evento_imagens WHERE id_imagem = ? AND id_evento = ? LIMIT 1', [imageId, id]);
        return rows[0] || null;
    }

    static async deleteImage(id, imageId) {
        const [result] = await db.query('DELETE FROM evento_imagens WHERE id_imagem = ? AND id_evento = ?', [imageId, id]);
        return result.affectedRows > 0;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM eventos WHERE id_evento = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Evento;
