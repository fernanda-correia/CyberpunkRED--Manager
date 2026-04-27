/**
 * server.js — Express server com autenticação por sessão e API REST
 * Todas as variáveis sensíveis ficam no .env (nunca expostas ao browser)
 */
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const { pool, initTables } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

/* ── Middleware ──────────────────────────────── */
app.use(express.json({ limit: '50mb' }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,       // NÃO acessível via document.cookie / console
        secure: false,        // true em produção com HTTPS
        maxAge: 7 * 24 * 60 * 60 * 1000  // 7 dias
    }
}));

/* ── Bloquear arquivos sensíveis ────────────── */
app.use((req, res, next) => {
    const blocked = ['/server.js', '/db.js', '/.env', '/package.json', '/package-lock.json', '/.gitignore'];
    if (blocked.includes(req.path) || req.path.startsWith('/node_modules')) {
        return res.status(403).send('Acesso negado');
    }
    next();
});

/* ── Rotas Públicas (login) ─────────────────── */
app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.post('/api/login', (req, res) => {
    const { password } = req.body || {};
    if (password === process.env.APP_PASSWORD) {
        req.session.authenticated = true;
        return res.json({ ok: true });
    }
    return res.status(401).json({ error: 'Senha incorreta' });
});

app.get('/api/check-auth', (req, res) => {
    res.json({ authenticated: !!req.session.authenticated });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ ok: true });
});

/* ── Guard de autenticação ──────────────────── */
function requireAuth(req, res, next) {
    if (req.session && req.session.authenticated) return next();

    // Se é requisição de página, redireciona para login
    if (req.accepts('html') && !req.path.startsWith('/api/')) {
        return res.redirect('/login.html');
    }
    return res.status(401).json({ error: 'Não autorizado' });
}

app.use(requireAuth);

/* ── Arquivos estáticos protegidos ──────────── */
app.use(express.static(__dirname, {
    index: 'index.html',
    extensions: ['html']
}));

/* ── API: Campanhas ──────────────────────────── */
app.get('/api/campanhas', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT data FROM campanhas ORDER BY data->>\'updatedAt\' DESC');
        res.json(rows.map(r => r.data));
    } catch (err) {
        console.error('GET /api/campanhas error:', err);
        res.status(500).json({ error: 'Erro ao carregar campanhas' });
    }
});

app.post('/api/campanhas', async (req, res) => {
    try {
        const data = req.body;
        if (!data || !data.id) return res.status(400).json({ error: 'ID obrigatório' });

        await pool.query(
            `INSERT INTO campanhas (id, data) VALUES ($1, $2)
             ON CONFLICT (id) DO UPDATE SET data = $2`,
            [data.id, JSON.stringify(data)]
        );
        res.json({ ok: true });
    } catch (err) {
        console.error('POST /api/campanhas error:', err);
        res.status(500).json({ error: 'Erro ao salvar campanha' });
    }
});

app.delete('/api/campanhas/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM campanhas WHERE id = $1', [req.params.id]);
        res.json({ ok: true });
    } catch (err) {
        console.error('DELETE /api/campanhas error:', err);
        res.status(500).json({ error: 'Erro ao excluir campanha' });
    }
});

/* ── API: Personagens ────────────────────────── */
app.get('/api/personagens', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT data FROM personagens ORDER BY data->>\'updatedAt\' DESC');
        res.json(rows.map(r => r.data));
    } catch (err) {
        console.error('GET /api/personagens error:', err);
        res.status(500).json({ error: 'Erro ao carregar personagens' });
    }
});

app.post('/api/personagens', async (req, res) => {
    try {
        const data = req.body;
        if (!data || !data.id) return res.status(400).json({ error: 'ID obrigatório' });

        await pool.query(
            `INSERT INTO personagens (id, data) VALUES ($1, $2)
             ON CONFLICT (id) DO UPDATE SET data = $2`,
            [data.id, JSON.stringify(data)]
        );
        res.json({ ok: true });
    } catch (err) {
        console.error('POST /api/personagens error:', err);
        res.status(500).json({ error: 'Erro ao salvar personagem' });
    }
});

app.delete('/api/personagens/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM personagens WHERE id = $1', [req.params.id]);
        res.json({ ok: true });
    } catch (err) {
        console.error('DELETE /api/personagens error:', err);
        res.status(500).json({ error: 'Erro ao excluir personagem' });
    }
});

/* ── Iniciar servidor ────────────────────────── */
async function start() {
    try {
        await initTables();
        app.listen(PORT, () => {
            console.log(`\n⚡ Cyberpunk RED Manager rodando em http://localhost:${PORT}\n`);
        });
    } catch (err) {
        console.error('Erro fatal ao iniciar:', err);
        process.exit(1);
    }
}

start();
