const { Router } = require('express');
const { pool } = require('../db');

const router = Router();

// List — only metadata, no dados
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, codigo, nome, orgao, status, created_at, updated_at
       FROM ripds ORDER BY updated_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get full RIPD
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM ripds WHERE id = $1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create
router.post('/', async (req, res) => {
  try {
    const { dados } = req.body;
    const c = dados?.cabecalho || {};
    const { rows } = await pool.query(
      `INSERT INTO ripds (codigo, nome, orgao, status, dados)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [c.codigo || null, c.nome || null, c.orgao || null, c.status || 'Em elaboração', JSON.stringify(dados)]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update
router.put('/:id', async (req, res) => {
  try {
    const { dados } = req.body;
    const c = dados?.cabecalho || {};
    const { rows } = await pool.query(
      `UPDATE ripds SET codigo=$1, nome=$2, orgao=$3, status=$4, dados=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`,
      [c.codigo || null, c.nome || null, c.orgao || null, c.status || 'Em elaboração', JSON.stringify(dados), req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM ripds WHERE id = $1', [req.params.id]);
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
