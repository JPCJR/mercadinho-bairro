const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', (req, res) => {
  res.json({ status: 'Mercadinho ON 🚀', dev: 'José Paulo' });
});

const db = require('./database');
app.use('/api/produtos', require('./routes/produtos'));
app.use('/api/vendas', require('./routes/vendas'));
app.use('/api/pix', require('./routes/pix'));

app.get('/{*splat}', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Mercadinho rodando na porta ${PORT}`);
  console.log(`📱 Abra no navegador: http://localhost:${PORT}`);
});