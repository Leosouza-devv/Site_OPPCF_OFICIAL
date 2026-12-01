'use strict';

const router = require('express').Router();
const adminController = require('../controllers/adminController.cjs');
const eventoController = require('../controllers/eventoController.cjs');
const dadoController = require('../controllers/dadoIndicadorController.cjs');
const { requireAuthentication } = require('../utils/http.cjs');
const { requireAdminPage, requireGeneralAdmin } = require('../utils/permissions.cjs');

router.get('/admin', requireAuthentication, requireAdminPage, adminController.renderAdmin);

router.get('/api/eventos', eventoController.list);
router.post('/api/eventos', requireAuthentication, requireGeneralAdmin, eventoController.create);
router.put('/api/eventos/:eventID', requireAuthentication, requireGeneralAdmin, eventoController.update);
router.delete('/api/eventos/:eventID', requireAuthentication, requireGeneralAdmin, eventoController.remove);

router.get('/api/dados-indicadores', dadoController.list);
router.post('/api/dados-indicadores', requireAuthentication, requireGeneralAdmin, dadoController.create);
router.put('/api/dados-indicadores/:dataID', requireAuthentication, requireGeneralAdmin, dadoController.update);
router.delete('/api/dados-indicadores/:dataID', requireAuthentication, requireGeneralAdmin, dadoController.remove);

module.exports = router;
