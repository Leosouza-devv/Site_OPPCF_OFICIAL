'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Evento = require('../modelos/evento.cjs');
const DadoIndicador = require('../modelos/dadoIndicador.cjs');
const Linha = require('../modelos/linha.cjs');
const Publicacao = require('../modelos/publicacao.cjs');
const Usuario = require('../modelos/user.cjs');
const eventos = require('../controllers/eventoController.cjs');
const indicadores = require('../controllers/dadoIndicadorController.cjs');
const linhas = require('../controllers/linhaController.cjs');
const publicacoes = require('../controllers/publicacaoController.cjs');
const userController = require('../controllers/userController.cjs');
const { hashPassword } = require('../utils/password.cjs');
const { canManageLine } = require('../utils/permissions.cjs');

function response() {
    return { statusCode: 200, payload: undefined, status(code) { this.statusCode = code; return this; }, json(value) { this.payload = value; return this; }, sendStatus(code) { this.statusCode = code; return this; } };
}

test('CRUD de eventos valida data e encaminha dados normalizados ao modelo', async () => {
    const original = { create: Evento.create, update: Evento.update, delete: Evento.delete, images: Evento.images };
    try {
        Evento.create = async (data) => ({ id_evento: 7, ...data });
        const res = response();
        await eventos.create({ body: { titulo: 'Roda de conversa', descricao: 'Encontro', data_evento: '2026-05-11', horario: '', local: '', link: '' } }, res);
        assert.equal(res.statusCode, 201);
        assert.equal(res.payload.data_evento, '2026-05-11');
        await assert.rejects(() => eventos.create({ body: { titulo: 'Inválido', descricao: 'x', data_evento: '2026-02-30' } }, response()), { status: 400 });
        Evento.update = async (id, data) => ({ id_evento: id, ...data });
        const updated = response();
        await eventos.update({ params: { eventID: '7' }, body: { titulo: 'Atualizado', descricao: 'x', data_evento: '2026-05-11' } }, updated);
        assert.equal(updated.payload.id_evento, 7);
        Evento.delete = async () => true;
        Evento.images = async () => [];
        const removed = response(); await eventos.remove({ params: { eventID: '7' } }, removed);
        assert.equal(removed.statusCode, 204);
    } finally { Object.assign(Evento, original); }
});

test('CRUD de linhas valida campos e encaminha operações ao modelo', async () => {
    const original = { create: Linha.create, update: Linha.update, delete: Linha.delete };
    try {
        Linha.create = async (data) => ({ id_linha: 5, ...data });
        const created = response();
        await linhas.createLinha({ body: { nome: 'Linha teste', resumo: 'Resumo' } }, created);
        assert.equal(created.statusCode, 201); assert.equal(created.payload.id_linha, 5);
        await assert.rejects(() => linhas.createLinha({ body: { nome: '' } }, response()), { status: 400 });
        Linha.update = async (id, data) => ({ id_linha: id, ...data });
        const updated = response(); await linhas.updateLinha({ params: { linhaID: '5' }, body: { nome: 'Linha alterada' } }, updated);
        assert.equal(updated.payload.nome, 'Linha alterada');
        Linha.delete = async () => true;
        const removed = response(); await linhas.deleteLinha({ params: { linhaID: '5' } }, removed); assert.equal(removed.statusCode, 204);
    } finally { Object.assign(Linha, original); }
});

test('CRUD de indicadores valida ano e valor numérico', async () => {
    const original = { create: DadoIndicador.create, update: DadoIndicador.update, delete: DadoIndicador.delete };
    try {
        DadoIndicador.create = async (data) => ({ id_dado: 2, ...data });
        const res = response();
        await indicadores.create({ body: { indicador: 'População', municipio: 'Valença', ano: '2024', valor: '70200', unidade: 'pessoas' } }, res);
        assert.equal(res.statusCode, 201); assert.equal(res.payload.valor, 70200);
        await assert.rejects(() => indicadores.create({ body: { indicador: 'x', municipio: 'y', ano: '2500', valor: 'não numérico' } }, response()), { status: 400 });
        DadoIndicador.update = async (id, data) => ({ id_dado: id, ...data });
        const updated = response(); await indicadores.update({ params: { dataID: '2' }, body: { indicador: 'População', municipio: 'Valença', ano: 2024, valor: 70000 } }, updated);
        assert.equal(updated.payload.id_dado, 2);
        DadoIndicador.delete = async () => true;
        const removed = response(); await indicadores.remove({ params: { dataID: '2' } }, removed); assert.equal(removed.statusCode, 204);
    } finally { Object.assign(DadoIndicador, original); }
});

test('admin de linha só administra o próprio id; geral administra qualquer linha', () => {
    assert.equal(canManageLine({ nivel_acesso: 3 }, 2), true);
    assert.equal(canManageLine({ nivel_acesso: 3 }, 1), false);
    assert.equal(canManageLine({ nivel_acesso: 1 }, 999), true);
    assert.equal(canManageLine({ nivel_acesso: 0 }, 1), false);
    assert.equal(canManageLine({ nivel_acesso: 2, id_linha_admin: 4 }, 4), true);
    assert.equal(canManageLine({ nivel_acesso: 2, id_linha_admin: 4 }, 1), false);
    assert.equal(canManageLine({ nivel_acesso: 2, id_linha_admin: null }, 1), false);
});

test('publicações exigem uma linha existente antes da persistência', async () => {
    const oldGet = Linha.getByID; const oldCreate = Publicacao.create;
    try {
        Linha.getByID = async (id) => id === 4 ? { id_linha: 4 } : null;
        Publicacao.create = async (data) => ({ id_publicacao: 9, ...data });
        const res = response();
        await publicacoes.createPublicacao({ body: { tipo: 'Artigo', titulo: 'Pesquisa', autores: 'Equipe', id_linha: '4' } }, res);
        assert.equal(res.statusCode, 201); assert.equal(res.payload.id_linha, 4);
        await assert.rejects(() => publicacoes.createPublicacao({ body: { tipo: 'Artigo', titulo: 'Pesquisa', autores: 'Equipe', id_linha: '99' } }, response()), { status: 400 });
    } finally { Linha.getByID = oldGet; Publicacao.create = oldCreate; }
});

test('cadastro, login e logout usam cookie e nunca retornam o hash de senha', async () => {
    const oldByName = Usuario.getByName; const oldByEmail = Usuario.getByEmail; const oldCreate = Usuario.create;
    try {
        let stored;
        Usuario.getByName = async (nome) => stored?.nome === nome ? stored : null;
        Usuario.getByEmail = async (email) => stored?.email === email ? stored : null;
        Usuario.create = async (data) => {
            stored = { id_usuario: 15, nome: data.nome, email: data.email, data_nascimento: data.data_nascimento, cidade: data.cidade, perfil: data.perfil, nivel_acesso: 0, ativo: 1, senha_hash: data.senha_hash };
            return { id_usuario: 15, nome: data.nome, cidade: data.cidade, perfil: data.perfil, nivel_acesso: 0 };
        };
        const res = Object.assign(response(), { cookieValue: '', cookie(name, value) { this.cookieValue = `${name}=${value}`; return this; }, clearCookie(name) { this.cleared = name; return this; }, end() { this.ended = true; return this; } });
        await userController.createUser({ body: { nome: 'Teste', email: 'teste@example.org', data_nascimento: '1990-05-15', cidade: 'Valença', password: 'Senha_segura_123' }, secure: true }, res);
        assert.equal(res.statusCode, 201); assert.equal(JSON.stringify(res.payload).includes('senha_hash'), false); assert.match(res.cookieValue, /^oppcf_session=/);
        stored.senha_hash = await hashPassword('Senha_segura_123');
        const logged = response(); logged.cookie = res.cookie;
        await userController.login({ body: { nome: 'Teste', password: 'Senha_segura_123' }, secure: true }, logged);
        assert.equal(logged.statusCode, 200); assert.equal(JSON.stringify(logged.payload).includes('senha_hash'), false);
        stored.ativo = 0;
        await assert.rejects(() => userController.login({ body: { nome: 'Teste', password: 'Senha_segura_123' }, secure: true }, response()), { status: 401 });
        const logout = Object.assign(response(), { clearCookie(name) { this.cleared = name; return this; }, end() { this.ended = true; return this; } });
        await userController.logout({}, logout); assert.equal(logout.statusCode, 204); assert.equal(logout.cleared, 'oppcf_session');
    } finally { Usuario.getByName = oldByName; Usuario.getByEmail = oldByEmail; Usuario.create = oldCreate; }
});
