'use strict';

const DadoIndicador = require('../modelos/dadoIndicador.cjs');
const { HttpError, readId, readStringFields } = require('../utils/http.cjs');

function indicatorData(body) {
    const data = readStringFields(body, { indicador: 200, municipio: 150, unidade: 80, fonte: 300 }, ['indicador', 'municipio']);
    const ano = Number(body.ano);
    const valor = Number(body.valor);
    if (!Number.isInteger(ano) || ano < 1800 || ano > 2200) throw new HttpError(400, 'Informe um ano válido.');
    if (!Number.isFinite(valor)) throw new HttpError(400, 'Informe um valor numérico válido.');
    return { ...data, ano, valor };
}

exports.list = async (req, res) => res.json(await DadoIndicador.list());
exports.create = async (req, res) => res.status(201).json(await DadoIndicador.create(indicatorData(req.body)));
exports.update = async (req, res) => {
    const record = await DadoIndicador.update(readId(req.params.dataID), indicatorData(req.body));
    if (!record) throw new HttpError(404, 'Dado de indicador não encontrado.');
    return res.json(record);
};
exports.remove = async (req, res) => {
    if (!await DadoIndicador.delete(readId(req.params.dataID))) throw new HttpError(404, 'Dado de indicador não encontrado.');
    return res.sendStatus(204);
};
