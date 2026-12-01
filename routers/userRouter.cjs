'use strict';

const router = require('express').Router();
const controller = require('../controllers/userController.cjs');
const { requireAuthentication } = require('../utils/http.cjs');

router.post('/api/user', controller.createUser);
router.post('/api/login', controller.login);
router.post('/api/logout', controller.logout);
router.get('/api/user/me', requireAuthentication, controller.getCurrentUser);
router.get('/api/user/:userID', requireAuthentication, controller.getUser);

module.exports = router;
