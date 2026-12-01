'use strict';

const router = require('express').Router();
const controller = require('../controllers/linhaController.cjs');
const { requireAuthentication } = require('../utils/http.cjs');
const { requireGeneralAdmin, requireLineManagerFromParam } = require('../utils/permissions.cjs');

router.get('/linhas', controller.renderLinhas);
router.get('/api/linha', controller.listLinhas);
router.get('/api/linha/:linhaID', controller.getLinhaApi);
router.post('/api/linha', requireAuthentication, requireGeneralAdmin, controller.createLinha);
router.put('/api/linha/:linhaID', requireAuthentication, requireLineManagerFromParam(), controller.updateLinha);
router.delete('/api/linha/:linhaID', requireAuthentication, requireLineManagerFromParam(), controller.deleteLinha);
router.get('/linha/:linhaID', controller.getLinha);

module.exports = router;
