'use strict';

const multer = require('multer');
const { HttpError } = require('../utils/http.cjs');

const parser = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 6 * 1024 * 1024, files: 1, fields: 2, parts: 3 },
    fileFilter(req, file, done) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return done(new HttpError(400, 'Formato não permitido. Envie JPEG, PNG ou WebP.'));
        return done(null, true);
    }
});

function singleImage(req, res, next) {
    parser.single('imagem')(req, res, (error) => {
        if (!error) return next();
        if (error instanceof multer.MulterError) {
            const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
            return next(new HttpError(status, error.code === 'LIMIT_FILE_SIZE' ? 'A imagem deve ter até 6 MB.' : 'Envie somente uma imagem por solicitação.'));
        }
        return next(error);
    });
}

module.exports = { singleImage };
