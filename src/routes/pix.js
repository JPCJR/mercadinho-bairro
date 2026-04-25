const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');

router.post('/qrcode', async (req, res) => {
  const { valor, venda_id } = req.body;
  
  const payload = [
    '000201',
    '26580014BR.GOV.BCB.PIX',
    '0136MERCADINHO.BAIRRO@GMAIL.COM',
    '52040000',
    '5303986',
    `54${valor.toFixed(2).length.toString().padStart(2, '0')}${valor.toFixed(2)}`,
    '5802BR',
    '5925MERCADINHO DO BAIRRO LTDA',
    '6009SAO PAULO',
    '62160512PAGAMENTOVENDA',
    '6304'
  ].join('');

  try {
    const qrcode_url = await QRCode.toDataURL(payload, {
      width: 400,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' }
    });
    res.json({ qrcode_url, payload, venda_id });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao gerar QR Code' });
  }
});

module.exports = router;