'use strict';

const router = require('express').Router();
const controller = require('../controllers/userController.cjs');
const { requireAuthentication } = require('../utils/http.cjs');

const attempts = new Map();
function limitLogin(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const current = attempts.get(key);
    if (!current || now - current.startedAt > 15 * 60 * 1000) {
        attempts.set(key, { startedAt: now, count: 1 });
        return next();
    }
    if (current.count >= 10) return res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos e tente novamente.' });
    current.count += 1;
    return next();
}

router.post('/api/user', controller.createUser);
router.post('/api/login', limitLogin, controller.login);
router.post('/api/logout', controller.logout);
router.get('/api/user/me', requireAuthentication, controller.getCurrentUser);
router.get('/api/user/:userID', requireAuthentication, controller.getUser);

module.exports = router;
