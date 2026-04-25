let carrinho = [];
let vendaAtual = null;

document.getElementById('busca-produto').addEventListener('input', async function() {
  const q = this.value;
  if (q.length < 2) return document.getElementById('sugestoes').innerHTML = '';
  
  const res = await fetch(`/api/produtos/buscar?q=${encodeURIComponent(q)}`);
  const produtos = await res.json();
  
  document.getElementById('sugestoes').innerHTML = produtos.map(p => `
    <div class="sugestao-item" onclick="adicionarAoCarrinho(${p.id}, '${p.nome.replace(/'/g, "\\'")}', ${p.preco})">
      ${p.nome} - R$ ${p.preco.toFixed(2)} (Estoque: ${p.estoque})
    </div>
  `).join('');
});

function adicionarAoCarrinho(id, nome, preco) {
  const existente = carrinho.find(item => item.id === id);
  if (existente) {
    existente.quantidade++;
  } else {
    carrinho.push({ id, nome, preco, quantidade: 1 });
  }
  document.getElementById('busca-produto').value = '';
  document.getElementById('sugestoes').innerHTML = '';
  renderizarCarrinho();
}

function renderizarCarrinho() {
  const container = document.getElementById('itens-carrinho');
  container.innerHTML = carrinho.map((item, index) => `
    <div class="carrinho-item">
      <span style="flex: 2;">${item.nome}</span>
      <span>R$ ${item.preco.toFixed(2)}</span>
      <input type="number" value="${item.quantidade}" min="1" onchange="alterarQuantidade(${index}, this.value)">
      <button onclick="removerItem(${index})">X</button>
    </div>
  `).join('');
  atualizarTotal();
}

function alterarQuantidade(index, qtd) {
  carrinho[index].quantidade = parseInt(qtd) || 1;
  renderizarCarrinho();
}

function removerItem(index) {
  carrinho.splice(index, 1);
  renderizarCarrinho();
}

function atualizarTotal() {
  let subtotal = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
  const desconto = parseFloat(document.getElementById('desconto').value) || 0;
  const total = subtotal - (subtotal * desconto / 100);
  
  document.getElementById('subtotal').innerText = subtotal.toFixed(2);
  document.getElementById('total-carrinho').innerText = total.toFixed(2);
}

async function finalizarVenda() {
  if (carrinho.length === 0) return alert('Carrinho vazio!');
  
  const forma = document.getElementById('forma-pagamento').value;
  let total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
  const desconto = parseFloat(document.getElementById('desconto').value) || 0;
  total = total - (total * desconto / 100);

  const res = await fetch('/api/vendas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ itens: carrinho, forma_pagamento: forma, total })
  });
  
  vendaAtual = await res.json();
  
  if (forma === 'pix') {
    gerarQRCodePIX(total);
  } else {
    alert('Venda finalizada!');
    limparCarrinho();
  }
}

async function gerarQRCodePIX(valor) {
  const res = await fetch('/api/pix/qrcode', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ valor, venda_id: vendaAtual.id })
  });
  
  const data = await res.json();
  document.getElementById('qrcode-img').src = data.qrcode_url;
  document.getElementById('pix-copia-cola').innerText = data.payload;
  document.getElementById('qrcode-container').style.display = 'block';
}

async function confirmarPagamento() {
  await fetch(`/api/vendas/${vendaAtual.id}/confirmar`, { method: 'PUT' });
  alert('Pagamento confirmado!');
  document.getElementById('qrcode-container').style.display = 'none';
  limparCarrinho();
}

function limparCarrinho() {
  carrinho = [];
  document.getElementById('desconto').value = 0;
  renderizarCarrinho();
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.busca')) {
    document.getElementById('sugestoes').innerHTML = '';
  }
});