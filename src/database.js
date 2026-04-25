const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'mercadinho.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL CHECK(preco > 0),
    estoque INTEGER DEFAULT 0,
    codigo_barras TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS vendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total REAL NOT NULL,
    forma_pagamento TEXT CHECK(forma_pagamento IN ('pix','dinheiro','cartao')) NOT NULL,
    status_pagamento TEXT DEFAULT 'pendente',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS itens_venda (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL,
    preco_unitario REAL NOT NULL,
    FOREIGN KEY (venda_id) REFERENCES vendas(id),
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
  );
`);

const count = db.prepare('SELECT COUNT(*) as total FROM produtos').get();
if (count.total === 0) {
  db.prepare('INSERT INTO produtos (nome, preco, estoque) VALUES (?, ?, ?)').run('Arroz 1kg', 6.99, 20);
  db.prepare('INSERT INTO produtos (nome, preco, estoque) VALUES (?, ?, ?)').run('Feijão 1kg', 8.49, 15);
  db.prepare('INSERT INTO produtos (nome, preco, estoque) VALUES (?, ?, ?)').run('Macarrão 500g', 4.99, 30);
  db.prepare('INSERT INTO produtos (nome, preco, estoque) VALUES (?, ?, ?)').run('Óleo de Soja', 9.99, 25);
  db.prepare('INSERT INTO produtos (nome, preco, estoque) VALUES (?, ?, ?)').run('Café 250g', 7.99, 18);
}

module.exports = db;