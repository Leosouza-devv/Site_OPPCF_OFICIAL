'use strict';

const SiteSettings = require('../modelos/siteSettings.cjs');
const { HttpError, readStringFields } = require('../utils/http.cjs');

exports.publicSettings = async (req, res) => res.json(await SiteSettings.getAll());
exports.update = async (req, res) => {
    const values = readStringFields(req.body, { grupo_pesquisa: 200, instituicao: 200, coordenacao: 150 }, Object.keys(SiteSettings.defaults));
    if (Object.values(values).some((value) => !value)) throw new HttpError(400, 'Preencha todas as informações institucionais.');
    return res.json(await SiteSettings.set(values, req.user.id_usuario));
};
