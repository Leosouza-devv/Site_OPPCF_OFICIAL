'use strict';

const { HttpError, readId } = require('./http.cjs');
const Publicacao = require('../modelos/publicacao.cjs');

function levelOf(user) {
    const level = Number(user?.nivel_acesso);
    return Number.isInteger(level) && level > 0 ? level : 0;
}

function isGeneralAdmin(user) { return levelOf(user) === 1; }

function managedLineId(user) {
    if (user && Object.prototype.hasOwnProperty.call(user, 'id_linha_admin')) {
        const linked = Number(user.id_linha_admin);
        return Number.isSafeInteger(linked) && linked > 0 ? linked : null;
    }
    const assigned = Number(user?.id_linha_admin);
    if (Number.isSafeInteger(assigned) && assigned > 0) return assigned;
    const legacyLevel = levelOf(user);
    return legacyLevel >= 2 ? legacyLevel - 1 : null;
}

function requireAdminPage(req, res, next) {
    if (!req.user || (levelOf(req.user) < 1 && !managedLineId(req.user))) return res.status(403).send('Acesso administrativo não autorizado.');
    return next();
}

function requireGeneralAdmin(req, res, next) {
    if (!isGeneralAdmin(req.user)) return res.status(403).json({ error: 'Ação permitida somente ao Administrador Geral.' });
    return next();
}

function canManageLine(user, lineId) {
    if (isGeneralAdmin(user)) return true;
    return managedLineId(user) === Number(lineId);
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
        if (isGeneralAdmin(req.user)) return next();
        const ownLineId = managedLineId(req.user);
        if (!ownLineId) return res.status(403).json({ error: 'Acesso administrativo não autorizado.' });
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

module.exports = { canManageLine, isGeneralAdmin, levelOf, managedLineId, requireAdminPage, requireGeneralAdmin, requireLineManagerFromParam, authorizePublicationTarget };
