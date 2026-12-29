'use strict';

const { getSessionUserId } = require('./auth.cjs');

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

async function requireAuthentication(req, res, next) {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ error: 'Autenticação necessária.' });
    try {
        req.user = await require('../modelos/user.cjs').getByID(userId);
        if (!req.user || Number(req.user.ativo) !== 1) return res.status(401).json({ error: 'Autenticação necessária.' });
        return next();
    } catch (error) {
        return next(error);
    }
}

function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
    if (res.headersSent) return next(error);
    const status = Number.isInteger(error.status) ? error.status
        : (error.code === 'ER_NO_REFERENCED_ROW_2' ? 400
            : (error.code === 'ER_DUP_ENTRY' || error.code === 'ER_ROW_IS_REFERENCED_2' ? 409 : 500));
    if (status >= 500) console.error('Falha ao processar requisição.', { code: error.code });
    const message = status >= 500 ? 'Não foi possível concluir a solicitação.'
        : (error.code === 'ER_DUP_ENTRY' ? 'Já existe um registro com esses dados.'
            : (error.code === 'ER_ROW_IS_REFERENCED_2' ? 'Este registro ainda está relacionado a publicações.'
                : (error.code === 'ER_NO_REFERENCED_ROW_2' ? 'A linha informada não existe.' : error.message)));
    return res.status(status).json({ error: message });
}

function readId(value) {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) throw new HttpError(400, 'Identificador inválido.');
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(400, 'Identificador inválido.');
    return id;
}

function readObject(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Envie um objeto JSON válido.');
    return body;
}

function readStringFields(body, limits, requiredFields) {
    const value = readObject(body);
    const result = {};
    for (const [field, limit] of Object.entries(limits)) {
        const item = value[field];
        if (item === undefined || item === null) {
            if (requiredFields.includes(field)) throw new HttpError(400, `O campo ${field} é obrigatório.`);
            result[field] = null;
            continue;
        }
        if (typeof item !== 'string') throw new HttpError(400, `O campo ${field} deve ser texto.`);
        const normalized = item.trim();
        if (requiredFields.includes(field) && !normalized) throw new HttpError(400, `O campo ${field} é obrigatório.`);
        if (normalized.length > limit) throw new HttpError(400, `O campo ${field} excede o limite de ${limit} caracteres.`);
        result[field] = normalized || null;
    }
    return result;
}

module.exports = { HttpError, requireAuthentication, errorHandler, readId, readObject, readStringFields };
