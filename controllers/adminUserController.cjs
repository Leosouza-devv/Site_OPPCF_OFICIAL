'use strict';

const Usuario = require('../modelos/user.cjs');
const Linha = require('../modelos/linha.cjs');
const { HttpError, readId, readObject } = require('../utils/http.cjs');

exports.list = async (req, res) => res.json(await Usuario.listForAdmin());

exports.setRole = async (req, res) => {
    const targetId = readId(req.params.userID);
    if (targetId === Number(req.user.id_usuario)) throw new HttpError(400, 'Use outra conta administrativa para alterar seu próprio acesso.');
    const body = readObject(req.body);
    let level, lineId = null;
    if (body.role === 'common') level = 0;
    else if (body.role === 'general') level = 1;
    else if (body.role === 'line') {
        lineId = readId(String(body.id_linha || ''));
        if (!await Linha.getByID(lineId)) throw new HttpError(400, 'Linha de pesquisa não encontrada.');
        if (await Usuario.lineAdminExists(lineId, targetId)) throw new HttpError(409, 'Esta linha já possui uma conta administradora vinculada. Desvincule a conta atual antes de trocar o administrador.');
        level = 2;
    } else throw new HttpError(400, 'Selecione um nível de acesso válido.');
    if (!await Usuario.getByID(targetId)) throw new HttpError(404, 'Usuário não encontrado.');
    await Usuario.setAccess(targetId, level, lineId);
    return res.json({ id_usuario: targetId, role: body.role, id_linha_admin: lineId });
};

exports.setActive = async (req, res) => {
    const targetId = readId(req.params.userID);
    if (targetId === Number(req.user.id_usuario)) throw new HttpError(400, 'Não é possível desativar a conta em uso.');
    const body = readObject(req.body);
    if (typeof body.ativo !== 'boolean') throw new HttpError(400, 'O campo ativo deve ser booleano.');
    if (!await Usuario.setActive(targetId, body.ativo)) throw new HttpError(404, 'Usuário não encontrado.');
    return res.json({ id_usuario: targetId, ativo: body.ativo });
};
