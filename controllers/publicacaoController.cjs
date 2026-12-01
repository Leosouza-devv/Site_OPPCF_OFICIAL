'use strict';

const Publicacao = require('../modelos/publicacao.cjs');
const Linha = require('../modelos/linha.cjs');
const { HttpError, readId, readStringFields } = require('../utils/http.cjs');

const publicationLimits = { tipo: 45, titulo: 200, autores: 1000, resumo: 3000, abstract: 3000, pdf_path: 200 };

async function publicationData(body) {
    const data = readStringFields(body, publicationLimits, ['tipo', 'titulo', 'autores']);
    let idLinha;
    try { idLinha = readId(String(body.id_linha)); }
    catch (_) { throw new HttpError(400, 'O campo id_linha deve ser um identificador válido.'); }
    if (!await Linha.getByID(idLinha)) throw new HttpError(400, 'A linha de pesquisa informada não existe.');
    return { ...data, id_linha: idLinha };
}

exports.listPublicacoes = async (req, res) => res.json(await Publicacao.list());

exports.createPublicacao = async (req, res) => {
    const created = await Publicacao.create(await publicationData(req.body));
    return res.status(201).json(created);
};

exports.getPublicacao = async (req, res) => {
    const publication = await Publicacao.getByID(readId(req.params.publicacaoID));
    if (!publication) throw new HttpError(404, 'Publicação não encontrada.');
    return res.json(publication);
};

exports.listByLinha = async (req, res) => {
    const id = readId(req.params.linhaID);
    if (!await Linha.getByID(id)) throw new HttpError(404, 'Linha não encontrada.');
    return res.json(await Publicacao.listByLinha(id));
};

exports.updatePublicacao = async (req, res) => {
    const id = readId(req.params.publicacaoID);
    const updated = await Publicacao.update(id, await publicationData(req.body));
    if (!updated) throw new HttpError(404, 'Publicação não encontrada.');
    return res.json(updated);
};

exports.deletePublicacao = async (req, res) => {
    if (!await Publicacao.delete(readId(req.params.publicacaoID))) throw new HttpError(404, 'Publicação não encontrada.');
    return res.sendStatus(204);
};
