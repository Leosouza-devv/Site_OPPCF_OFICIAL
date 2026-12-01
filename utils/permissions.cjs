'use strict';

const { HttpError, readId } = require('./http.cjs');
const Publicacao = require('../modelos/publicacao.cjs');

function levelOf(user) {
    const level = Number(user?.nivel_acesso);
    return Number.isInteger(level) && level > 0 ? level : 0;
}

function requireAdminPage(req, res, next) {
    if (!req.user || levelOf(req.user) < 1) return res.status(403).send('Acesso administrativo não autorizado.');
    return next();
}

function requireGeneralAdmin(req, res, next) {
    if (levelOf(req.user) !== 1) return res.status(403).json({ error: 'Ação permitida somente ao Administrador Geral.' });
    return next();
}

function canManageLine(user, lineId) {
    const level = levelOf(user);
    if (level === 1) return true;
    return level >= 2 && Number(lineId) === level - 1;
}

function requireLineManagerFromParam(paramName = 'linhaID') {
    return (req, res, next) => {
        let lineId;
        try { lineId = readId(req.params[paramName]); }
        catch (error) { return next(error); }
        if (!canManageLine(req.user, lineId)) return res.status(403).json({ error: 'Você não administra esta linha de pesquisa.' });
        req.authorizedLineId = lineId;
        return next();
    };
}

async function authorizePublicationTarget(req, res, next) {
    try {
        const level = levelOf(req.user);
        if (level === 1) return next();
        if (level < 2) return res.status(403).json({ error: 'Acesso administrativo não autorizado.' });

        const ownLineId = level - 1;
        let publication;
        if (req.params.publicacaoID) {
            publication = await Publicacao.getByID(readId(req.params.publicacaoID));
            if (!publication) throw new HttpError(404, 'Publicação não encontrada.');
        }
        let targetLineId = publication?.id_linha;
        if (req.body?.id_linha !== undefined) {
            try { targetLineId = readId(String(req.body.id_linha)); }
            catch (_) { return res.status(403).json({ error: 'Você não administra esta linha de pesquisa.' }); }
        }
        if (Number(targetLineId) !== ownLineId || (publication && Number(publication.id_linha) !== ownLineId)) {
            return res.status(403).json({ error: 'Você não administra esta linha de pesquisa.' });
        }
        req.authorizedLineId = ownLineId;
        return next();
    } catch (error) { return next(error); }
}

module.exports = { canManageLine, levelOf, requireAdminPage, requireGeneralAdmin, requireLineManagerFromParam, authorizePublicationTarget };
