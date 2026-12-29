'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../app.cjs');
const { parseSidraValue } = require('../public/static/js/sidra-value.js');

test('carrega os módulos do Express sem conectar ao MySQL', () => {
    assert.equal(typeof app, 'function');
    for (const file of ['../routers/userRouter.cjs', '../routers/adminRouter.cjs', '../routers/linhaRouter.cjs', '../routers/publicacao.cjs']) {
        assert.equal(typeof require(file), 'function');
    }
});

test('health retorna status HTTP sem detalhes internos', async (t) => {
    const server = app.listen(0);
    t.after(() => server.close());
    const address = server.address();
    const response = await new Promise((resolve, reject) => {
        http.get({ hostname: '127.0.0.1', port: address.port, path: '/health' }, (res) => {
            let body = '';
            res.setEncoding('utf8'); res.on('data', (chunk) => { body += chunk; });
            res.on('end', () => resolve({ status: res.statusCode, body }));
        }).on('error', reject);
    });
    assert.equal(response.status, 200);
    assert.deepEqual(JSON.parse(response.body), { status: 'ok' });
});

test('parser SIDRA mantém números e reconhece formatos brasileiros', () => {
    assert.equal(parseSidraValue('3104489'), 3104489);
    assert.equal(parseSidraValue('1.234,56'), 1234.56);
    assert.equal(parseSidraValue('...'), null);
});
