'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { HttpError } = require('../utils/http.cjs');

const ASSET_ROOT = path.resolve(process.env.OPPCF_ASSETS_DIR || path.join(__dirname, '..', 'public', 'assets'));
const IMAGE_DIR = path.join(ASSET_ROOT, 'uploads', 'eventos');
const ALLOWED = new Map([
    ['image/jpeg', { ext: '.jpg', signature: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff }],
    ['image/png', { ext: '.png', signature: (b) => b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) }],
    ['image/webp', { ext: '.webp', signature: (b) => b.length >= 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' }]
]);

async function store(file) {
    if (!file || !Buffer.isBuffer(file.buffer) || file.size > 6 * 1024 * 1024) throw new HttpError(400, 'A imagem deve ter até 6 MB.');
    const type = ALLOWED.get(file.mimetype);
    if (!type || !type.signature(file.buffer)) throw new HttpError(400, 'Envie uma imagem JPEG, PNG ou WebP válida.');
    const storedName = `${crypto.randomUUID()}${type.ext}`;
    await fs.mkdir(IMAGE_DIR, { recursive: true });
    await fs.writeFile(path.join(IMAGE_DIR, storedName), file.buffer, { flag: 'wx', mode: 0o644 });
    return {
        caminho: `/assets/uploads/eventos/${storedName}`,
        nome_original: path.basename(String(file.originalname || 'imagem').replace(/\\/g, '/')).replace(/[\r\n\0]/g, '').slice(0, 255),
        nome_armazenado: storedName,
        mime_type: file.mimetype,
        tamanho_bytes: file.size
    };
}

async function remove(storedName) {
    if (typeof storedName !== 'string' || !/^[a-f0-9-]+\.(jpg|png|webp)$/.test(storedName)) return;
    const target = path.resolve(IMAGE_DIR, storedName);
    if (!target.startsWith(`${IMAGE_DIR}${path.sep}`)) return;
    await fs.rm(target, { force: true });
}

module.exports = { ASSET_ROOT, IMAGE_DIR, remove, store };
