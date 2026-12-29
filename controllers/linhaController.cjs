'use strict';

const Linha = require('../modelos/linha.cjs');
const Publicacao = require('../modelos/publicacao.cjs');
const { HttpError, readId, readStringFields } = require('../utils/http.cjs');
const { canManageLine } = require('../utils/permissions.cjs');

const lineLimits = { nome: 200, resumo: 1000, pdf_path: 200, orientador: 100, orientandos: 1000, objetivos: 1000, imagem_url: 500, status: 20 };
const requiredLineFields = ['nome'];

function validatedLine(body) {
    const data = readStringFields(body, lineLimits, requiredLineFields);
    data.status = data.status || 'rascunho';
    if (!['rascunho', 'publicado', 'arquivado'].includes(data.status)) throw new HttpError(400, 'Status de linha inválido.');
    if (data.imagem_url && !data.imagem_url.startsWith('/assets/')) throw new HttpError(400, 'A imagem deve estar em um caminho local de assets permitido.');
    return data;
}

exports.listLinhas = async (req, res) => res.json(await Linha.list({ publishedOnly: true }));
exports.adminListLinhas = async (req, res) => {
    const lines = await Linha.list();
    return res.json(lines.filter((line) => canManageLine(req.user, line.id_linha)));
};

exports.getLinhaApi = async (req, res) => {
    const id = readId(req.params.linhaID);
    const linha = await Linha.getByID(id);
    if (!linha) throw new HttpError(404, 'Linha não encontrada.');
    if (linha.status !== 'publicado' && !canManageLine(req.user, id)) throw new HttpError(404, 'Linha não encontrada.');
    return res.json(linha);
};

exports.renderLinhas = async (req, res) => {
    const linhas = await Linha.list({ publishedOnly: true });
    res.render('linhas', { pageTitle: 'Linhas de pesquisa', linhas });
};

exports.createLinha = async (req, res) => {
    const data = validatedLine(req.body);
    const created = await Linha.create(data);
    res.status(201).json(created);
};

exports.updateLinha = async (req, res) => {
    const id = readId(req.params.linhaID);
    const data = validatedLine(req.body);
    const updated = await Linha.update(id, data);
    if (!updated) throw new HttpError(404, 'Linha não encontrada.');
    return res.json(updated);
};

exports.deleteLinha = async (req, res) => {
    const deleted = await Linha.delete(readId(req.params.linhaID));
    if (!deleted) throw new HttpError(404, 'Linha não encontrada.');
    return res.sendStatus(204);
};

exports.getLinha = async (req, res) => {
    const id = readId(req.params.linhaID);
    const linha = await Linha.getByID(id);
    if (!linha) throw new HttpError(404, 'Linha não encontrada.');
    if (linha.status !== 'publicado' && !canManageLine(req.user, id)) throw new HttpError(404, 'Linha não encontrada.');
    const publicacoes = await Publicacao.listByLinha(id, { publishedOnly: !canManageLine(req.user, id) });
    return res.render('linha', { ...linha, pageTitle: linha.nome, publicacoes });
};
