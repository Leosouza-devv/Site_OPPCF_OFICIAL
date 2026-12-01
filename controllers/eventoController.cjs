'use strict';

const Evento = require('../modelos/evento.cjs');
const { HttpError, readId, readStringFields } = require('../utils/http.cjs');

function eventData(body) {
    const data = readStringFields(body, { titulo: 200, descricao: 5000, data_evento: 10, horario: 20, local: 200, link: 500 }, ['titulo', 'descricao', 'data_evento']);
    const dateParts = data.data_evento.split('-').map(Number);
    const parsedDate = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.data_evento) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== data.data_evento) throw new HttpError(400, 'Informe uma data válida.');
    if (data.link && !/^https?:\/\//i.test(data.link)) throw new HttpError(400, 'O link deve começar com http:// ou https://.');
    return data;
}

exports.list = async (req, res) => res.json(await Evento.list());
exports.create = async (req, res) => res.status(201).json(await Evento.create(eventData(req.body)));
exports.update = async (req, res) => {
    const event = await Evento.update(readId(req.params.eventID), eventData(req.body));
    if (!event) throw new HttpError(404, 'Evento não encontrado.');
    return res.json(event);
};
exports.remove = async (req, res) => {
    if (!await Evento.delete(readId(req.params.eventID))) throw new HttpError(404, 'Evento não encontrado.');
    return res.sendStatus(204);
};
