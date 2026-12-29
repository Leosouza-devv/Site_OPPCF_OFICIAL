'use strict';

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const required = ['app.cjs', 'views/layout.pug', 'database/schema.sql', 'public/static/index.html'];
const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
    console.error(`Arquivos necessários ausentes: ${missing.join(', ')}`);
    process.exitCode = 1;
} else {
    for (const folder of ['controllers', 'modelos', 'routers', 'utils', 'database']) {
        for (const file of fs.readdirSync(path.join(root, folder)).filter((name) => name.endsWith('.cjs'))) {
            new Function(fs.readFileSync(path.join(root, folder, file), 'utf8'));
        }
    }
    for (const file of fs.readdirSync(path.join(root, 'public/static/js')).filter((name) => name.endsWith('.js'))) {
        new Function(fs.readFileSync(path.join(root, 'public/static/js', file), 'utf8'));
    }
    const pug = require('pug');
    for (const file of fs.readdirSync(path.join(root, 'views')).filter((name) => name.endsWith('.pug'))) {
        pug.compileFile(path.join(root, 'views', file));
    }
    console.log('Build verificado: arquivos de aplicação e módulos CommonJS válidos.');
}
