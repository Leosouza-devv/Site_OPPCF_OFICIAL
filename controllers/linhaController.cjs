'use strict';

const Linha = require('../modelos/linha.cjs');
const Publicacao = require('../modelos/publicacao.cjs');
const { HttpError, readId, readStringFields } = require('../utils/http.cjs');

const lineLimits = { nome: 200, resumo: 1000, pdf_path: 200, orientador: 100, orientandos: 1000, objetivos: 1000 };
const requiredLineFields = ['nome'];

exports.listLinhas = async (req, res) => res.json(await Linha.list());

exports.getLinhaApi = async (req, res) => {
    const linha = await Linha.getByID(readId(req.params.linhaID));
    if (!linha) throw new HttpError(404, 'Linha não encontrada.');
    return res.json(linha);
};

exports.renderLinhas = async (req, res) => {
    const linhas = await Linha.list();
    res.render('linhas', { pageTitle: 'Linhas de pesquisa', linhas });
};

exports.createLinha = async (req, res) => {
    const data = readStringFields(req.body, lineLimits, requiredLineFields);
    const created = await Linha.create(data);
    res.status(201).json(created);
};

exports.updateLinha = async (req, res) => {
    const id = readId(req.params.linhaID);
    const data = readStringFields(req.body, lineLimits, requiredLineFields);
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
    const publicacoes = await Publicacao.listByLinha(id);
    return res.render('linha', { ...linha, pageTitle: linha.nome, publicacoes });
};
