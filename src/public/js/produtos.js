async function buscarProdutos() {
  const q = document.getElementById('busca')?.value || '';
  const res = await fetch(`/api/produtos?q=${encodeURIComponent(q)}`);
  const produtos = await res.json();
  
  const lista = document.getElementById('lista-produtos');
  lista.innerHTML = produtos.map(p => `
    <div class="produto-card">
      <span><strong>${p.nome}</strong> - R$ ${p.preco.toFixed(2)} | Estoque: ${p.estoque}</span>
      <div>
        <button onclick="editarProduto(${p.id}, '${p.nome.replace(/'/g, "\\'")}', ${p.preco}, ${p.estoque})">Editar</button>
        <button onclick="deletarProduto(${p.id})" style="background:#dc3545;color:white;border:none;padding:5px 15px;border-radius:5px;margin-left:5px;">X</button>
      </div>
    </div>
  `).join('');
}

document.getElementById('form-produto').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome = document.getElementById('nome').value;
  const preco = parseFloat(document.getElementById('preco').value);
  const estoque = parseInt(document.getElementById('estoque').value) || 0;

  const editId = e.target.dataset.editId;
  const url = editId ? `/api/produtos/${editId}` : '/api/produtos';
  const method = editId ? 'PUT' : 'POST';

  await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, preco, estoque })
  });

  e.target.reset();
  delete e.target.dataset.editId;
  document.querySelector('#form-produto button').innerText = 'Salvar Produto';
  buscarProdutos();
});

async function deletarProduto(id) {
  if (confirm('Remover este produto?')) {
    await fetch(`/api/produtos/${id}`, { method: 'DELETE' });
    buscarProdutos();
  }
}

function editarProduto(id, nome, preco, estoque) {
  document.getElementById('nome').value = nome;
  document.getElementById('preco').value = preco;
  document.getElementById('estoque').value = estoque;
  document.getElementById('form-produto').dataset.editId = id;
  document.querySelector('#form-produto button').innerText = 'Atualizar Produto';
}

buscarProdutos();