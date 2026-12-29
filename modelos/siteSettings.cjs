'use strict';

const db = require('../database/db.cjs');

const defaults = Object.freeze({
    grupo_pesquisa: 'Observatório de Políticas Públicas do Centro-Sul Fluminense',
    instituicao: 'Instituto Federal do Rio de Janeiro (IFRJ) - Campus Eng. Paulo de Frontin',
    coordenacao: 'Rodrigo dos Santos Borges'
});

class SiteSettings {
    static async getAll() {
        const [rows] = await db.query('SELECT chave, valor FROM configuracoes_site WHERE chave IN (?, ?, ?)', Object.keys(defaults));
        return { ...defaults, ...Object.fromEntries(rows.map((row) => [row.chave, row.valor])) };
    }

    static async set(values, userId) {
        for (const [chave, valor] of Object.entries(values)) {
            await db.query('INSERT INTO configuracoes_site (chave, valor, atualizado_por) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor), atualizado_por = VALUES(atualizado_por)', [chave, valor, userId]);
        }
        return this.getAll();
    }
}

SiteSettings.defaults = defaults;
module.exports = SiteSettings;
