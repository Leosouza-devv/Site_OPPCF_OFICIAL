'use strict';

const crypto = require('crypto');

const COOKIE_NAME = 'oppcf_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7;
if (process.env.NODE_ENV === 'production' && !process.env.APP_SESSION_SECRET) {
    console.error('[config] APP_SESSION_SECRET ausente; o servidor HTTP iniciará, mas a autenticação ficará indisponível. Configure um segredo persistente no painel.');
}
const SESSION_SECRET = process.env.APP_SESSION_SECRET || (process.env.NODE_ENV === 'production' ? null : crypto.randomBytes(32).toString('hex'));

function sign(value) {
    if (!SESSION_SECRET) throw new Error('Autenticação indisponível: APP_SESSION_SECRET não configurada.');
    return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('base64url');
}

function createSessionToken(userId) {
    const payload = `${userId}.${Math.floor(Date.now() / 1000) + SESSION_SECONDS}`;
    return `${payload}.${sign(payload)}`;
}

function getSessionUserId(req) {
    if (!SESSION_SECRET) return null;
    const cookieHeader = req.headers.cookie || '';
    const cookie = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
    if (!cookie) return null;
    let token;
    try { token = decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1)); } catch (_) { return null; }
    const [userId, expiresAt, signature, extra] = token.split('.');
    if (extra !== undefined || !/^[1-9]\d*$/.test(userId) || !/^\d+$/.test(expiresAt) || Number(expiresAt) < Math.floor(Date.now() / 1000)) return null;
    const payload = `${userId}.${expiresAt}`;
    const expected = Buffer.from(sign(payload));
    const actual = Buffer.from(signature || '');
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
    return Number(userId);
}

function setSessionCookie(res, userId, req) {
    if (!SESSION_SECRET) throw new Error('Autenticação indisponível: APP_SESSION_SECRET não configurada.');
    const secure = process.env.NODE_ENV === 'production' || req.secure;
    res.cookie(COOKIE_NAME, createSessionToken(userId), {
        httpOnly: true,
        secure,
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_SECONDS * 1000
    });
}

function clearSessionCookie(res) {
    res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' });
}

module.exports = { COOKIE_NAME, clearSessionCookie, getSessionUserId, setSessionCookie };
