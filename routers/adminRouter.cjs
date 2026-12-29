'use strict';

const router = require('express').Router();
const adminController = require('../controllers/adminController.cjs');
const eventoController = require('../controllers/eventoController.cjs');
const dadoController = require('../controllers/dadoIndicadorController.cjs');
const userController = require('../controllers/adminUserController.cjs');
const linhaController = require('../controllers/linhaController.cjs');
const publicacaoController = require('../controllers/publicacaoController.cjs');
const settingsController = require('../controllers/siteSettingsController.cjs');
const upload = require('../services/upload.cjs');
const { requireAuthentication } = require('../utils/http.cjs');
const { requireAdminPage, requireGeneralAdmin, requireLineManagerFromParam } = require('../utils/permissions.cjs');

router.get('/admin', requireAuthentication, requireAdminPage, adminController.renderAdmin);
router.get('/api/admin/overview', requireAuthentication, requireAdminPage, adminController.overview);
router.get('/api/admin/configuracoes', requireAuthentication, requireGeneralAdmin, settingsController.publicSettings);
router.put('/api/admin/configuracoes', requireAuthentication, requireGeneralAdmin, settingsController.update);

router.get('/api/admin/usuarios', requireAuthentication, requireGeneralAdmin, userController.list);
router.put('/api/admin/usuarios/:userID/permissao', requireAuthentication, requireGeneralAdmin, userController.setRole);
router.put('/api/admin/usuarios/:userID/ativo', requireAuthentication, requireGeneralAdmin, userController.setActive);
router.get('/api/admin/linhas', requireAuthentication, requireAdminPage, linhaController.adminListLinhas);
router.get('/api/admin/publicacoes', requireAuthentication, requireAdminPage, publicacaoController.adminListPublicacoes);
router.get('/api/admin/linha/:linhaID/publicacoes', requireAuthentication, requireAdminPage, requireLineManagerFromParam(), publicacaoController.adminListByLinha);

router.get('/api/eventos', eventoController.list);
router.get('/api/admin/eventos', requireAuthentication, requireGeneralAdmin, eventoController.adminList);
router.post('/api/eventos', requireAuthentication, requireGeneralAdmin, eventoController.create);
router.put('/api/eventos/:eventID', requireAuthentication, requireGeneralAdmin, eventoController.update);
router.delete('/api/eventos/:eventID', requireAuthentication, requireGeneralAdmin, eventoController.remove);
router.get('/api/eventos/:eventID/imagens', eventoController.publicImages);
router.get('/api/admin/eventos/:eventID/imagens', requireAuthentication, requireGeneralAdmin, eventoController.listAllImages);
router.post('/api/eventos/:eventID/imagens', requireAuthentication, requireGeneralAdmin, upload.singleImage, eventoController.addImage);
router.delete('/api/eventos/:eventID/imagens/:imageID', requireAuthentication, requireGeneralAdmin, eventoController.removeImage);

router.get('/api/dados-indicadores', dadoController.list);
router.post('/api/dados-indicadores', requireAuthentication, requireGeneralAdmin, dadoController.create);
router.put('/api/dados-indicadores/:dataID', requireAuthentication, requireGeneralAdmin, dadoController.update);
router.delete('/api/dados-indicadores/:dataID', requireAuthentication, requireGeneralAdmin, dadoController.remove);

module.exports = router;
