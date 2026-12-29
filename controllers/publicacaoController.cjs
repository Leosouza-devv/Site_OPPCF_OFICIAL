'use strict';

const Publicacao = require('../modelos/publicacao.cjs');
const Linha = require('../modelos/linha.cjs');
const { HttpError, readId, readStringFields } = require('../utils/http.cjs');
const { canManageLine } = require('../utils/permissions.cjs');
const { isGeneralAdmin } = require('../utils/permissions.cjs');

const publicationLimits = { tipo: 45, titulo: 200, autores: 1000, resumo: 3000, abstract: 3000, pdf_path: 200, conteudo: 12000, data_publicacao: 10, fonte: 500, link_externo: 500, imagem_capa: 500, status: 20 };

async function publicationData(body) {
    const data = readStringFields(body, publicationLimits, ['tipo', 'titulo', 'autores']);
    data.status = data.status || 'rascunho';
    if (!['rascunho', 'publicado', 'arquivado'].includes(data.status)) throw new HttpError(400, 'Status de publicação inválido.');
    if (data.data_publicacao) {
        const parts = data.data_publicacao.split('-').map(Number);
        const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data.data_publicacao) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== data.data_publicacao) throw new HttpError(400, 'Data de publicação inválida.');
    }
    if (data.link_externo && !/^https?:\/\//i.test(data.link_externo)) throw new HttpError(400, 'O link externo deve começar com http:// ou https://.');
    if (data.imagem_capa && !data.imagem_capa.startsWith('/assets/')) throw new HttpError(400, 'A imagem deve estar em um caminho local de assets permitido.');
    let idLinha;
    try { idLinha = readId(String(body.id_linha)); }
    catch (_) { throw new HttpError(400, 'O campo id_linha deve ser um identificador válido.'); }
    if (!await Linha.getByID(idLinha)) throw new HttpError(400, 'A linha de pesquisa informada não existe.');
    return { ...data, id_linha: idLinha };
}

exports.listPublicacoes = async (req, res) => res.json(await Publicacao.list({ publishedOnly: true }));
exports.adminListPublicacoes = async (req, res) => {
    const rows = await Publicacao.list();
    return res.json(isGeneralAdmin(req.user) ? rows : rows.filter((row) => canManageLine(req.user, row.id_linha)));
};
exports.adminListByLinha = async (req, res) => res.json(await Publicacao.listByLinha(readId(req.params.linhaID)));

exports.createPublicacao = async (req, res) => {
    const created = await Publicacao.create(await publicationData(req.body));
    return res.status(201).json(created);
};

exports.getPublicacao = async (req, res) => {
    const publication = await Publicacao.getByID(readId(req.params.publicacaoID));
    if (!publication) throw new HttpError(404, 'Publicação não encontrada.');
    if (publication.status !== 'publicado' || !await Linha.getByID(publication.id_linha, { publishedOnly: true })) {
        if (!canManageLine(req.user, publication.id_linha)) throw new HttpError(404, 'Publicação não encontrada.');
    }
    return res.json(publication);
};

exports.listByLinha = async (req, res) => {
    const id = readId(req.params.linhaID);
    const line = await Linha.getByID(id);
    if (!line || (line.status !== 'publicado' && !canManageLine(req.user, id))) throw new HttpError(404, 'Linha não encontrada.');
    return res.json(await Publicacao.listByLinha(id, { publishedOnly: !canManageLine(req.user, id) }));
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
