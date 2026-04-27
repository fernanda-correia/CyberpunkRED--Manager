/**
 * db.js — Conexão e inicialização do PostgreSQL (Neon)
 */
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

/**
 * Cria as tabelas se não existirem
 */
async function initTables() {
    const client = await pool.connect();
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS campanhas (
                id   TEXT PRIMARY KEY,
                data JSONB NOT NULL DEFAULT '{}'
            );
        `);
        await client.query(`
            CREATE TABLE IF NOT EXISTS personagens (
                id   TEXT PRIMARY KEY,
                data JSONB NOT NULL DEFAULT '{}'
            );
        `);
        console.log('✔ Tabelas verificadas/criadas com sucesso.');
    } finally {
        client.release();
    }
}

module.exports = { pool, initTables };
