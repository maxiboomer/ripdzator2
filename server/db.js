const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ripds (
      id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      codigo      VARCHAR(100),
      nome        TEXT,
      orgao       TEXT,
      status      VARCHAR(50) NOT NULL DEFAULT 'Em elaboração',
      dados       JSONB NOT NULL DEFAULT '{}',
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS ripds_created_idx ON ripds (created_at DESC);
  `);
}

module.exports = { pool, initDb };
