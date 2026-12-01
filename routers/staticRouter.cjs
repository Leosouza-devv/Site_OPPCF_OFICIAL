'use strict';

const router = require('express').Router();
const path = require('path');

router.get('/eventos', (req, res) => res.sendFile(path.join(__dirname, '../public/static/paginas/Eventos.html')));
router.get('/dados', (req, res) => res.sendFile(path.join(__dirname, '../public/static/paginas/dados.html')));

module.exports = router;
