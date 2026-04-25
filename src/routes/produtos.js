const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const { q } = req.query;
  if (q) {
    const produtos = db.prepare('SELECT * FROM produtos WHERE nome LIKE ? ORDER BY nome LIMIT 10').all(`%${q}%`);
    return res.json(produtos);
  }
  const produtos = db.prepare('SELECT * FROM produtos ORDER BY nome').all();
  res.json(produtos);
});

router.get('/buscar', (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  const produtos = db.prepare('SELECT * FROM produtos WHERE nome LIKE ? AND estoque > 0 ORDER BY nome LIMIT 6').all(`%${q}%`);
  res.json(produtos);
});

router.post('/', (req, res) => {
  const { nome, preco, estoque, codigo_barras } = req.body;
  if (!nome || !preco) return res.status(400).json({ error: 'Nome e preco sao obrigatorios' });
  const result = db.prepare('INSERT INTO produtos (nome, preco, estoque, codigo_barras) VALUES (?, ?, ?, ?)').run(nome, preco, estoque || 0, codigo_barras || null);
  res.json({ id: result.lastInsertRowid, message: 'Produto criado!' });
});

router.put('/:id', (req, res) => {
  const { nome, preco, estoque } = req.body;
  db.prepare('UPDATE produtos SET nome = ?, preco = ?, estoque = ? WHERE id = ?').run(nome, preco, estoque, req.params.id);
  res.json({ message: 'Produto atualizado!' });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM produtos WHERE id = ?').run(req.params.id);
  res.json({ message: 'Produto removido!' });
});

module.exports = router;