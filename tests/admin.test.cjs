'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Usuario = require('../modelos/user.cjs');
const Linha = require('../modelos/linha.cjs');
const Publicacao = require('../modelos/publicacao.cjs');
const Evento = require('../modelos/evento.cjs');
const adminUsers = require('../controllers/adminUserController.cjs');
const lineController = require('../controllers/linhaController.cjs');
const publicationController = require('../controllers/publicacaoController.cjs');
const eventController = require('../controllers/eventoController.cjs');
const permissions = require('../utils/permissions.cjs');

const response = () => ({ code: 200, value: null, status(code) { this.code = code; return this; }, json(value) { this.value = value; return this; }, send(value) { this.value = value; return this; } });

test('visitor and line admin are blocked from general-only actions', () => {
    const res = response();
    permissions.requireGeneralAdmin({ user: { nivel_acesso: 0 } }, res, () => assert.fail('visitor should not pass'));
    assert.equal(res.code, 403);
    const lineAdminResponse = response();
    permissions.requireGeneralAdmin({ user: { nivel_acesso: 2, id_linha_admin: 4 } }, lineAdminResponse, () => assert.fail('line admin should not pass'));
    assert.equal(lineAdminResponse.code, 403);
    assert.equal(permissions.canManageLine({ nivel_acesso: 2, id_linha_admin: 4 }, 5), false);
});

test('general admin can assign a user to a line by database ID', async () => {
    const oldGet = Usuario.getByID, oldSet = Usuario.setAccess, oldAdmin = Usuario.lineAdminExists, oldLine = Linha.getByID;
    try {
        let saved;
        Usuario.getByID = async (id) => ({ id_usuario: id });
        Usuario.setAccess = async (...args) => { saved = args; return true; };
        Usuario.lineAdminExists = async () => false;
        Linha.getByID = async (id) => ({ id_linha: id });
        const res = response();
        await adminUsers.setRole({ params: { userID: '12' }, user: { id_usuario: 1, nivel_acesso: 1 }, body: { role: 'line', id_linha: '7' } }, res);
        assert.deepEqual(saved, [12, 2, 7]);
        assert.equal(res.value.id_linha_admin, 7);
        await assert.rejects(() => adminUsers.setRole({ params: { userID: '12' }, user: { id_usuario: 12, nivel_acesso: 1 }, body: { role: 'general' } }, response()), { status: 400 });
    } finally { Usuario.getByID = oldGet; Usuario.setAccess = oldSet; Usuario.lineAdminExists = oldAdmin; Linha.getByID = oldLine; }
});

test('visitor-facing list controllers request published records only', async () => {
    const oldLines = Linha.list, oldPubs = Publicacao.list, oldEvents = Evento.list;
    try {
        const calls = [];
        Linha.list = async (options) => { calls.push(['lines', options]); return []; };
        Publicacao.list = async (options) => { calls.push(['publications', options]); return []; };
        Evento.list = async (options) => { calls.push(['events', options]); return []; };
        await lineController.listLinhas({}, response());
        await publicationController.listPublicacoes({}, response());
        await eventController.list({}, response());
        assert.deepEqual(calls, [['lines', { publishedOnly: true }], ['publications', { publishedOnly: true }], ['events', { publishedOnly: true }]]);
    } finally { Linha.list = oldLines; Publicacao.list = oldPubs; Evento.list = oldEvents; }
});

test('schema contém estado editorial, vínculo por linha e galeria de eventos; homepage usa grade dinâmica', () => {
    const root = path.join(__dirname, '..');
    const schema = fs.readFileSync(path.join(root, 'database/schema.sql'), 'utf8');
    const homepage = fs.readFileSync(path.join(root, 'public/static/index.html'), 'utf8');
    assert.match(schema, /id_linha_admin INT NULL/);
    assert.match(schema, /status ENUM\('rascunho', 'publicado', 'arquivado'\)/);
    assert.match(schema, /CREATE TABLE IF NOT EXISTS evento_imagens/);
    assert.match(homepage, /data-lines-grid/);
    assert.doesNotMatch(homepage, /href="\/linha\/[1-4]"/);
});
