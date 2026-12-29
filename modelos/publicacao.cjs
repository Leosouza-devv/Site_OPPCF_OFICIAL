'use strict';

const db = require('../database/db.cjs');
const queries = require('../database/queries.cjs');
const fields = ['tipo', 'titulo', 'autores', 'resumo', 'abstract', 'pdf_path', 'id_linha', 'conteudo', 'data_publicacao', 'fonte', 'link_externo', 'imagem_capa', 'status'];

class Publicacao {
    static async create(data) {
        const [result] = await db.query(queries.createPublicacao, fields.map((field) => data[field]));
        return this.getByID(result.insertId);
    }

    static async list({ publishedOnly = false } = {}) {
        const [rows] = await db.query(`SELECT p.id_publicacao, p.tipo, p.titulo, p.autores, p.resumo, p.abstract, p.pdf_path, p.id_linha, p.conteudo, p.data_publicacao, p.fonte, p.link_externo, p.imagem_capa, p.status, l.nome AS linha_nome FROM publicacoes p LEFT JOIN linhas l ON l.id_linha = p.id_linha ${publishedOnly ? "WHERE p.status = 'publicado' AND l.status = 'publicado'" : ''} ORDER BY p.data_publicacao DESC, p.titulo, p.id_publicacao`);
        return rows;
    }

    static async getByID(id) {
        const [rows] = await db.query(`SELECT p.id_publicacao, p.tipo, p.titulo, p.autores, p.resumo, p.abstract, p.pdf_path, p.id_linha, p.conteudo, p.data_publicacao, p.fonte, p.link_externo, p.imagem_capa, p.status, l.nome AS linha_nome FROM publicacoes p LEFT JOIN linhas l ON l.id_linha = p.id_linha WHERE p.id_publicacao = ? LIMIT 1`, [id]);
        return rows[0] || null;
    }

    static async listByLinha(id, { publishedOnly = false } = {}) {
        const [rows] = await db.query(`SELECT p.id_publicacao, p.tipo, p.titulo, p.autores, p.resumo, p.abstract, p.pdf_path, p.id_linha, p.conteudo, p.data_publicacao, p.fonte, p.link_externo, p.imagem_capa, p.status, l.nome AS linha_nome FROM publicacoes p LEFT JOIN linhas l ON l.id_linha = p.id_linha WHERE p.id_linha = ? ${publishedOnly ? "AND p.status = 'publicado' AND l.status = 'publicado'" : ''} ORDER BY p.data_publicacao DESC, p.titulo, p.id_publicacao`, [id]);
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
