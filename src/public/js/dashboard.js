async function carregarDashboard() {
  try {
    const res = await fetch('/api/vendas/hoje');
    if (!res.ok) throw new Error('Erro ao carregar');
    const data = await res.json();
    
    document.getElementById('qtd-vendas').innerText = data.quantidade;
    document.getElementById('total-vendas').innerText = `R$ ${data.total.toFixed(2)}`;
    
    const ultimas = document.getElementById('ultimas-vendas');
    if (data.vendas.length > 0) {
      ultimas.innerHTML = '<h3>Ultimas Vendas:</h3>' + 
        data.vendas.map(v => `
          <p style="padding: 10px; border-bottom: 1px solid #eee;">
            ${new Date(v.created_at).toLocaleTimeString()} - 
            ${v.forma_pagamento.toUpperCase()} - 
            R$ ${v.total.toFixed(2)}
          </p>
        `).join('');
    } else {
      ultimas.innerHTML = '<p style="text-align: center; padding: 30px;">Nenhuma venda hoje ainda</p>';
    }
  } catch (err) {
    console.error(err);
  }
}

carregarDashboard();
setInterval(carregarDashboard, 30000);