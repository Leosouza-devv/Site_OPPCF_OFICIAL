'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
process.env.OPPCF_ASSETS_DIR = path.join(os.tmpdir(), `oppcf-test-${crypto.randomUUID()}`);
const storage = require('../services/eventImageStorage.cjs');

test('upload salva imagem com nome aleatório e rejeita assinatura inválida', async (t) => {
    t.after(() => fs.rm(storage.ASSET_ROOT, { recursive: true, force: true }));
    const file = { mimetype: 'image/png', originalname: '../../banner.png', size: 8, buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]) };
    const result = await storage.store(file);
    assert.match(result.caminho, /^\/assets\/uploads\/eventos\/[a-f0-9-]+\.png$/);
    assert.equal(result.nome_original, 'banner.png');
    await assert.rejects(() => storage.store({ ...file, mimetype: 'image/jpeg' }), { status: 400 });
    await storage.remove(result.nome_armazenado);
    await assert.rejects(() => fs.access(path.join(storage.IMAGE_DIR, result.nome_armazenado)));
});
