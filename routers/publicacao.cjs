'use strict';

const router = require('express').Router();
const controller = require('../controllers/publicacaoController.cjs');
const { requireAuthentication } = require('../utils/http.cjs');
const { authorizePublicationTarget } = require('../utils/permissions.cjs');

router.get('/api/publicacao', controller.listPublicacoes);
router.post('/api/publicacao', requireAuthentication, authorizePublicationTarget, controller.createPublicacao);
router.get('/api/publicacao/:publicacaoID', controller.getPublicacao);
router.put('/api/publicacao/:publicacaoID', requireAuthentication, authorizePublicationTarget, controller.updatePublicacao);
router.delete('/api/publicacao/:publicacaoID', requireAuthentication, authorizePublicationTarget, controller.deletePublicacao);
router.get('/api/linha/:linhaID/publicacoes', controller.listByLinha);

module.exports = router;
