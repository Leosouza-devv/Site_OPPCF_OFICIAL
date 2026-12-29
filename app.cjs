'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const app = express();
const staticRoot = path.join(__dirname, 'public/static');
const assetRoot = path.resolve(process.env.OPPCF_ASSETS_DIR || path.join(__dirname, 'public/assets'));
const { errorHandler } = require('./utils/http.cjs');

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

const requiredEnvironment = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'APP_SESSION_SECRET'];
const missingEnvironment = requiredEnvironment.filter((name) => !process.env[name]);
if (missingEnvironment.length) console.error(`[config] Variáveis obrigatórias ausentes: ${missingEnvironment.join(', ')}`);
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use((req, res, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) || !req.headers.origin) return next();
    try {
        if (new URL(req.headers.origin).host !== req.get('host')) return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    } catch (_) { return res.status(403).json({ error: 'Origem da requisição inválida.' }); }
    return next();
});

app.use(express.static(staticRoot));
app.use('/assets', express.static(assetRoot, { dotfiles: 'deny', index: false, setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff') }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(require('./routers/legalRouter.cjs'));
app.use(require('./routers/staticRouter.cjs'));
app.use(require('./routers/userRouter.cjs'));
app.use(require('./routers/adminRouter.cjs'));
app.use(require('./routers/linhaRouter.cjs'));
app.use(require('./routers/publicacao.cjs'));

app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;
if (require.main === module) {
    const server = app.listen(port, () => console.log(`Server is running on port ${port}`));
    const shutdown = async () => {
        server.close();
        try { await require('./database/db.cjs').close(); } catch (_) { /* no connection opened */ }
    };
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
}

module.exports = app;
