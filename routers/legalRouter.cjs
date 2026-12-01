'use strict';

const router = require('express').Router();
const path = require('path');

router.get('/legal/privacidade', (req, res) => res.sendFile(path.join(__dirname, '../public/static/paginas/PoliticasDePrivacidade.html')));
router.get('/legal/ia', (req, res) => res.sendFile(path.join(__dirname, '../public/static/paginas/TermoDeUsoEticoDaIA.html')));

module.exports = router;
