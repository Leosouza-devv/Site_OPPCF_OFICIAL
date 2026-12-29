'use strict';

const Usuario = require('../modelos/user.cjs');
const { hashPassword, verifyPassword } = require('../utils/password.cjs');
const { clearSessionCookie, setSessionCookie } = require('../utils/auth.cjs');
const { HttpError, readId, readObject } = require('../utils/http.cjs');

exports.createUser = async (req, res) => {
    const body = readObject(req.body);
    const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const dataNascimento = typeof body.data_nascimento === 'string' ? body.data_nascimento : '';
    const cidade = typeof body.cidade === 'string' ? body.cidade.trim() : '';
    const perfil = typeof body.perfil === 'string' ? body.perfil.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!nome || nome.length > 45) throw new HttpError(400, 'O nome é obrigatório e deve ter até 45 caracteres.');
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Informe um e-mail válido com até 254 caracteres.');
    const dateParts = dataNascimento.split('-').map(Number);
    const parsedBirthDate = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento) || Number.isNaN(parsedBirthDate.getTime()) || parsedBirthDate.toISOString().slice(0, 10) !== dataNascimento || parsedBirthDate > new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`)) {
        throw new HttpError(400, 'Informe uma data de nascimento válida, que não seja futura.');
    }
    if (!cidade || cidade.length > 100) throw new HttpError(400, 'A cidade é obrigatória e deve ter até 100 caracteres.');
    if (perfil.length > 45) throw new HttpError(400, 'O perfil deve ter até 45 caracteres.');
    if (password.length < 8 || password.length > 1024) throw new HttpError(400, 'A senha deve ter entre 8 e 1024 caracteres.');

    const existing = await Usuario.getByName(nome);
    if (existing) throw new HttpError(409, 'Já existe uma conta com este nome.');
    if (await Usuario.getByEmail(email)) throw new HttpError(409, 'Já existe uma conta com este e-mail.');
    const user = await Usuario.create({ nome, email, data_nascimento: dataNascimento, cidade, perfil: perfil || null, senha_hash: await hashPassword(password) });
    setSessionCookie(res, user.id_usuario, req);
    return res.status(201).json(user);
};

exports.login = async (req, res) => {
    const body = readObject(req.body);
    const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!nome || !password) throw new HttpError(400, 'Informe seu nome e sua senha.');
    const user = await Usuario.getByName(nome);
    if (!user || Number(user.ativo) !== 1 || !(await verifyPassword(password, user.senha_hash))) throw new HttpError(401, 'Nome ou senha incorretos.');
    setSessionCookie(res, user.id_usuario, req);
    const { senha_hash, ...safeUser } = user;
    return res.json(safeUser);
};

exports.logout = async (req, res) => {
    clearSessionCookie(res);
    return res.status(204).end();
};

exports.getCurrentUser = async (req, res) => res.json(req.user);

exports.getUser = async (req, res) => {
    const requestedId = readId(req.params.userID);
    if (requestedId !== req.user.id_usuario) throw new HttpError(403, 'Acesso não autorizado.');
    const user = await Usuario.getByID(requestedId);
    if (!user) throw new HttpError(404, 'Usuário não encontrado.');
    return res.json(user);
};
