'use strict';

const Linha = require('../modelos/linha.cjs');
const { isGeneralAdmin, managedLineId, levelOf } = require('../utils/permissions.cjs');
const Publicacao = require('../modelos/publicacao.cjs');
const Evento = require('../modelos/evento.cjs');

exports.renderAdmin = async (req, res) => {
    const level = levelOf(req.user);
    const generalAdmin = isGeneralAdmin(req.user);
    const allLines = await Linha.list();
    const ownLineId = managedLineId(req.user);
    const accessibleLines = generalAdmin ? allLines : allLines.filter((line) => line.id_linha === ownLineId);
    if (!generalAdmin && !accessibleLines.length) return res.status(403).send('A linha atribuída a esta conta não existe.');
    return res.render('admin', {
        pageTitle: 'Painel Administrativo',
        currentUser: req.user,
        nivelAcesso: level,
        generalAdmin,
        lines: accessibleLines
    });
};

exports.overview = async (req, res) => {
    const generalAdmin = isGeneralAdmin(req.user);
    const lineId = managedLineId(req.user);
    const [allLines, publications, events] = await Promise.all([Linha.list(), Publicacao.list(), generalAdmin ? Evento.list() : Promise.resolve([])]);
    const lines = generalAdmin ? allLines : allLines.filter((line) => Number(line.id_linha) === lineId);
    const pubRows = generalAdmin ? publications : publications.filter((row) => Number(row.id_linha) === lineId);
    return res.json({
        linhas: { total: lines.length, publicadas: lines.filter((row) => row.status === 'publicado').length, rascunhos: lines.filter((row) => row.status === 'rascunho').length },
        publicacoes: { total: pubRows.length, publicadas: pubRows.filter((row) => row.status === 'publicado').length, rascunhos: pubRows.filter((row) => row.status === 'rascunho').length },
        eventos: { total: events.length, publicadas: events.filter((row) => row.status === 'publicado').length, rascunhos: events.filter((row) => row.status === 'rascunho').length }
    });
};
