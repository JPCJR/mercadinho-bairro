const express = require('express');
const router = express.Router();
const db = require('../database');

router.post('/', (req, res) => {
  const { itens, forma_pagamento, total } = req.body;
  if (!itens || itens.length === 0) return res.status(400).json({ error: 'Carrinho vazio' });

  const insertVenda = db.prepare('INSERT INTO vendas (total, forma_pagamento) VALUES (?, ?)');
  const insertItem = db.prepare('INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)');
  const updateEstoque = db.prepare('UPDATE produtos SET estoque = estoque - ? WHERE id = ?');

  const venda = db.transaction(() => {
    const result = insertVenda.run(total, forma_pagamento);
    const vendaId = result.lastInsertRowid;
    itens.forEach(item => {
      insertItem.run(vendaId, item.id, item.quantidade, item.preco);
      updateEstoque.run(item.quantidade, item.id);
    });
    return vendaId;
  })();

  res.json({ id: venda, total, forma_pagamento, message: 'Venda registrada!' });
});

router.put('/:id/confirmar', (req, res) => {
  db.prepare("UPDATE vendas SET status_pagamento = 'confirmado' WHERE id = ?").run(req.params.id);
  res.json({ message: 'Pagamento confirmado!' });
});

router.get('/hoje', (req, res) => {
  const hoje = new Date().toISOString().split('T')[0];
  const vendas = db.prepare("SELECT * FROM vendas WHERE date(created_at) = ? AND status_pagamento = 'confirmado'").all(hoje);
  const total = vendas.reduce((acc, v) => acc + v.total, 0);
  res.json({ vendas, total, quantidade: vendas.length });
});

module.exports = router;