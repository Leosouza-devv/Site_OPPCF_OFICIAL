'use strict';

const Linha = require('../modelos/linha.cjs');
const { levelOf } = require('../utils/permissions.cjs');

exports.renderAdmin = async (req, res) => {
    const level = levelOf(req.user);
    const generalAdmin = level === 1;
    const allLines = await Linha.list();
    const accessibleLines = generalAdmin ? allLines : allLines.filter((line) => line.id_linha === level - 1);
    if (!generalAdmin && !accessibleLines.length) return res.status(403).send('A linha atribuída a esta conta não existe.');
    return res.render('admin', {
        pageTitle: 'Painel Administrativo',
        currentUser: req.user,
        nivelAcesso: level,
        generalAdmin,
        lines: accessibleLines
    });
};
