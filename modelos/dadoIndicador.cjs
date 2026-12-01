'use strict';

const db = require('../database/db.cjs');

class DadoIndicador {
    static async list() {
        const [rows] = await db.query('SELECT id_dado, indicador, municipio, ano, valor, unidade, fonte FROM dados_indicadores ORDER BY indicador, municipio, ano DESC');
        return rows;
    }

    static async create(data) {
        const [result] = await db.query('INSERT INTO dados_indicadores (indicador, municipio, ano, valor, unidade, fonte) VALUES (?, ?, ?, ?, ?, ?)', [data.indicador, data.municipio, data.ano, data.valor, data.unidade, data.fonte]);
        const [rows] = await db.query('SELECT id_dado, indicador, municipio, ano, valor, unidade, fonte FROM dados_indicadores WHERE id_dado = ?', [result.insertId]);
        return rows[0];
    }

    static async update(id, data) {
        const [result] = await db.query('UPDATE dados_indicadores SET indicador = ?, municipio = ?, ano = ?, valor = ?, unidade = ?, fonte = ? WHERE id_dado = ?', [data.indicador, data.municipio, data.ano, data.valor, data.unidade, data.fonte, id]);
        if (!result.affectedRows) return null;
        const [rows] = await db.query('SELECT id_dado, indicador, municipio, ano, valor, unidade, fonte FROM dados_indicadores WHERE id_dado = ?', [id]);
        return rows[0] || null;
    }

    static async delete(id) {
        const [result] = await db.query('DELETE FROM dados_indicadores WHERE id_dado = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = DadoIndicador;
