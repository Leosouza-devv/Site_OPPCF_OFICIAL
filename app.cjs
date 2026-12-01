'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const app = express();
const staticRoot = path.join(__dirname, 'public/static');
const { errorHandler } = require('./utils/http.cjs');

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

app.use(express.static(staticRoot));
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
