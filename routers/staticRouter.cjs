'use strict';

const router = require('express').Router();
const path = require('path');
const settings = require('../controllers/siteSettingsController.cjs');

router.get('/api/configuracoes', settings.publicSettings);
router.get('/eventos', (req, res) => res.sendFile(path.join(__dirname, '../public/static/paginas/Eventos.html')));
router.get('/dados', (req, res) => res.sendFile(path.join(__dirname, '../public/static/paginas/dados.html')));

module.exports = router;
