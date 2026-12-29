'use strict';

const Evento = require('../modelos/evento.cjs');
const { HttpError, readId, readStringFields } = require('../utils/http.cjs');

function eventData(body) {
    const data = readStringFields(body, { titulo: 200, descricao: 5000, data_evento: 10, horario: 20, local: 200, link: 500, organizacao: 200, participantes: 2000, status: 20 }, ['titulo', 'descricao', 'data_evento']);
    const dateParts = data.data_evento.split('-').map(Number);
    const parsedDate = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.data_evento) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== data.data_evento) throw new HttpError(400, 'Informe uma data válida.');
    if (data.link && !/^https?:\/\//i.test(data.link)) throw new HttpError(400, 'O link deve começar com http:// ou https://.');
    data.status = data.status || 'rascunho';
    if (!['rascunho', 'publicado', 'arquivado'].includes(data.status)) throw new HttpError(400, 'Status de evento inválido.');
    return data;
}

exports.list = async (req, res) => res.json(await Evento.list({ publishedOnly: true }));
exports.adminList = async (req, res) => res.json(await Evento.list());
exports.create = async (req, res) => res.status(201).json(await Evento.create(eventData(req.body)));
exports.update = async (req, res) => {
    const event = await Evento.update(readId(req.params.eventID), eventData(req.body));
    if (!event) throw new HttpError(404, 'Evento não encontrado.');
    return res.json(event);
};
exports.remove = async (req, res) => {
    const id = readId(req.params.eventID);
    const images = await Evento.images(id);
    if (!await Evento.delete(id)) throw new HttpError(404, 'Evento não encontrado.');
    const storage = require('../services/eventImageStorage.cjs');
    await Promise.all(images.map((image) => storage.remove(image.nome_armazenado)));
    return res.sendStatus(204);
};
exports.images = async (req, res) => res.json(await Evento.images(readId(req.params.eventID)));
exports.publicImages = async (req, res) => {
    const event = await Evento.getByID(readId(req.params.eventID));
    if (!event || event.status !== 'publicado') throw new HttpError(404, 'Evento não encontrado.');
    return res.json(await Evento.images(event.id_evento, { publishedOnly: true }));
};
exports.addImage = async (req, res) => {
    const id = readId(req.params.eventID);
    if (!await Evento.getByID(id)) throw new HttpError(404, 'Evento não encontrado.');
    if ((await Evento.images(id)).length >= 20) throw new HttpError(400, 'Cada evento pode ter até 20 imagens.');
    if (!req.file) throw new HttpError(400, 'Selecione um arquivo de imagem.');
    const image = await require('../services/eventImageStorage.cjs').store(req.file);
    try {
        const record = await Evento.addImage(id, image, req.user.id_usuario);
        return res.status(201).json(record);
    } catch (error) {
        await require('../services/eventImageStorage.cjs').remove(image.nome_armazenado);
        throw error;
    }
};
exports.removeImage = async (req, res) => {
    const id = readId(req.params.eventID), imageId = readId(req.params.imageID);
    const image = await Evento.getImage(id, imageId);
    if (!image) throw new HttpError(404, 'Imagem não encontrada.');
    await Evento.deleteImage(id, imageId);
    await require('../services/eventImageStorage.cjs').remove(image.nome_armazenado);
    const remaining = await Evento.images(id);
    await require('../database/db.cjs').query('UPDATE eventos SET imagem_url = ? WHERE id_evento = ?', [remaining[0]?.caminho || null, id]);
    return res.sendStatus(204);
};

exports.listAllImages = async (req, res) => res.json(await Evento.images(readId(req.params.eventID)));
