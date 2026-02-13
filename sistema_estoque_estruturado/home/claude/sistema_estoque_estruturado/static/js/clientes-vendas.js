// ==================== CLIENTES ====================

let clientesCache = [];
let itensVendaTemp = [];

// Carregar clientes
async function carregarClientes() {
    try {
        const response = await fetch('/clientes');
        const clientes = await response.json();
        clientesCache = clientes;
        exibirClientes(clientes);
    } catch (error) {
        console.error('Erro ao carregar clientes:', error);
        mostrarMensagem('Erro ao carregar clientes', 'danger');
    }
}

// Exibir clientes na tabela
function exibirClientes(clientes) {
    const tbody = document.getElementById('lista-clientes');
    
    if (clientes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Nenhum cliente cadastrado</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    
    clientes.forEach(cliente => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${cliente.nome}</td>
            <td>${cliente.cpf_cnpj || '-'}</td>
            <td>${cliente.telefone || '-'}</td>
            <td>${cliente.email || '-'}</td>
            <td>${cliente.cidade || '-'}</td>
            <td>
                <div class="btn-group">
                    <button class="btn btn-info btn-sm" onclick="editarCliente(${cliente.id})">✏️</button>
                    <button class="btn btn-danger btn-sm" onclick="deletarCliente(${cliente.id}, '${cliente.nome}')">🗑️</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Modal de cliente
function abrirModalCliente() {
    document.getElementById('titulo-modal-cliente').textContent = '➕ Novo Cliente';
    document.getElementById('form-cliente').reset();
    document.getElementById('cliente-id').value = '';
    document.getElementById('modal-cliente').classList.add('active');
}

function fecharModalCliente() {
    document.getElementById('modal-cliente').classList.remove('active');
}

async function editarCliente(id) {
    try {
        const response = await fetch(`/cliente/${id}`);
        const cliente = await response.json();
        
        document.getElementById('titulo-modal-cliente').textContent = '✏️ Editar Cliente';
        document.getElementById('cliente-id').value = cliente.id;
        document.getElementById('cliente-nome').value = cliente.nome;
        document.getElementById('cliente-cpf').value = cliente.cpf_cnpj || '';
        document.getElementById('cliente-telefone').value = cliente.telefone || '';
        document.getElementById('cliente-email').value = cliente.email || '';
        document.getElementById('cliente-endereco').value = cliente.endereco || '';
        document.getElementById('cliente-cidade').value = cliente.cidade || '';
        document.getElementById('cliente-estado').value = cliente.estado || '';
        
        abrirModalCliente();
    } catch (error) {
        mostrarMensagem('Erro ao carregar cliente', 'danger');
    }
}

async function deletarCliente(id, nome) {
    if (!confirm(`Tem certeza que deseja deletar o cliente "${nome}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/cliente/deletar/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            mostrarMensagem('Cliente removido com sucesso!', 'success');
            carregarClientes();
        } else {
            mostrarMensagem('Erro ao remover cliente', 'danger');
        }
    } catch (error) {
        mostrarMensagem('Erro ao remover cliente', 'danger');
    }
}

// Formulário de cliente
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('form-cliente').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const id = document.getElementById('cliente-id').value;
        const dados = {
            nome: document.getElementById('cliente-nome').value,
            cpf_cnpj: document.getElementById('cliente-cpf').value,
            telefone: document.getElementById('cliente-telefone').value,
            email: document.getElementById('cliente-email').value,
            endereco: document.getElementById('cliente-endereco').value,
            cidade: document.getElementById('cliente-cidade').value,
            estado: document.getElementById('cliente-estado').value
        };
        
        try {
            let response;
            if (id) {
                // Atualizar
                response = await fetch(`/cliente/atualizar/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dados)
                });
            } else {
                // Adicionar
                response = await fetch('/cliente/adicionar', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dados)
                });
            }
            
            if (response.ok) {
                mostrarMensagem(id ? 'Cliente atualizado!' : 'Cliente adicionado!', 'success');
                fecharModalCliente();
                carregarClientes();
            } else {
                const error = await response.json();
                mostrarMensagem(error.error || 'Erro ao salvar cliente', 'danger');
            }
        } catch (error) {
            mostrarMensagem('Erro ao salvar cliente', 'danger');
        }
    });
});

// ==================== VENDAS ====================

// Carregar vendas
async function carregarVendas() {
    try {
        const response = await fetch('/vendas/relatorio');
        const data = await response.json();
        exibirVendas(data.vendas);
        atualizarEstatisticasVendas(data.estatisticas);
    } catch (error) {
        console.error('Erro ao carregar vendas:', error);
        mostrarMensagem('Erro ao carregar vendas', 'danger');
    }
}

// Exibir vendas
function exibirVendas(vendas) {
    const tbody = document.getElementById('lista-vendas');
    
    if (vendas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">Nenhuma venda registrada</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    
    vendas.forEach(venda => {
        const tr = document.createElement('tr');
        const data = new Date(venda.data_venda).toLocaleString('pt-BR');
        
        tr.innerHTML = `
            <td>${data}</td>
            <td>${venda.cliente_nome || 'Sem cadastro'}</td>
            <td>R$ ${venda.valor_total.toFixed(2)}</td>
            <td>${venda.forma_pagamento || '-'}</td>
            <td>
                <button class="btn btn-info btn-sm" onclick="verDetalhesVenda(${venda.id})">👁️ Ver</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Atualizar estatísticas
function atualizarEstatisticasVendas(stats) {
    document.getElementById('stat-total-vendas').textContent = stats.total_vendas;
    document.getElementById('stat-valor-total').textContent = `R$ ${stats.valor_total.toFixed(2)}`;
    document.getElementById('stat-ticket-medio').textContent = `R$ ${stats.ticket_medio.toFixed(2)}`;
}

// Filtrar vendas
async function filtrarVendas() {
    const inicio = document.getElementById('filtro-data-inicio').value;
    const fim = document.getElementById('filtro-data-fim').value;
    
    if (!inicio || !fim) {
        mostrarMensagem('Informe as datas de início e fim', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`/vendas/relatorio?inicio=${inicio}&fim=${fim}`);
        const data = await response.json();
        exibirVendas(data.vendas);
        atualizarEstatisticasVendas(data.estatisticas);
    } catch (error) {
        mostrarMensagem('Erro ao filtrar vendas', 'danger');
    }
}

async function filtrarVendasMes() {
    const mesAno = document.getElementById('filtro-mes').value;
    
    if (!mesAno) {
        mostrarMensagem('Selecione um mês', 'warning');
        return;
    }
    
    // Converter YYYY-MM para primeiro e último dia do mês
    const [ano, mes] = mesAno.split('-');
    const primeiroDia = `${ano}-${mes}-01`;
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const ultimoDiaMes = `${ano}-${mes}-${ultimoDia}`;
    
    try {
        const response = await fetch(`/vendas/relatorio?inicio=${primeiroDia}&fim=${ultimoDiaMes}`);
        const data = await response.json();
        exibirVendas(data.vendas);
        atualizarEstatisticasVendas(data.estatisticas);
        
        // Mostrar resumo do mês
        const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                       'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
        const nomeMes = meses[parseInt(mes) - 1];
        
        mostrarMensagem(`📅 ${nomeMes}/${ano}: ${data.estatisticas.total_vendas} vendas - R$ ${data.estatisticas.valor_total.toFixed(2)}`, 'info');
    } catch (error) {
        mostrarMensagem('Erro ao filtrar vendas', 'danger');
    }
}

function limparFiltroVendas() {
    document.getElementById('filtro-data-inicio').value = '';
    document.getElementById('filtro-data-fim').value = '';
    document.getElementById('filtro-mes').value = '';
    carregarVendas();
}

// Modal de venda
function abrirModalVenda() {
    document.getElementById('form-venda').reset();
    itensVendaTemp = [];
    atualizarTabelaItensVenda();
    carregarClientesSelect();
    carregarProdutosVendaSelect();
    document.getElementById('modal-venda').classList.add('active');
}

function fecharModalVenda() {
    document.getElementById('modal-venda').classList.remove('active');
}

async function carregarClientesSelect() {
    try {
        const response = await fetch('/clientes');
        const clientes = await response.json();
        
        const select = document.getElementById('venda-cliente');
        select.innerHTML = '<option value="">Venda sem cadastro</option>';
        
        clientes.forEach(c => {
            select.innerHTML += `<option value="${c.id}">${c.nome}</option>`;
        });
    } catch (error) {
        console.error('Erro ao carregar clientes:', error);
    }
}

async function carregarProdutosVendaSelect() {
    try {
        const response = await fetch('/produtos');
        const produtos = await response.json();
        
        const select = document.getElementById('venda-produto');
        select.innerHTML = '<option value="">Selecione...</option>';
        
        produtos.forEach(p => {
            if (p.quantidade > 0) {
                select.innerHTML += `<option value="${p.id}" data-preco="${p.preco_venda}" data-estoque="${p.quantidade}">${p.nome} - R$ ${p.preco_venda.toFixed(2)} (Est: ${p.quantidade})</option>`;
            }
        });
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
    }
}

// Adicionar item à venda
function adicionarItemVenda() {
    const select = document.getElementById('venda-produto');
    const option = select.options[select.selectedIndex];
    const quantidade = parseInt(document.getElementById('venda-quantidade').value);
    
    if (!option.value) {
        mostrarMensagem('Selecione um produto', 'warning');
        return;
    }
    
    const estoque = parseInt(option.getAttribute('data-estoque'));
    if (quantidade > estoque) {
        mostrarMensagem(`Estoque insuficiente! Disponível: ${estoque}`, 'danger');
        return;
    }
    
    const produtoId = parseInt(option.value);
    const produtoNome = option.text.split(' - ')[0];
    const precoUnitario = parseFloat(option.getAttribute('data-preco'));
    const subtotal = quantidade * precoUnitario;
    
    // Verificar se o produto já foi adicionado
    const index = itensVendaTemp.findIndex(item => item.produto_id === produtoId);
    if (index >= 0) {
        itensVendaTemp[index].quantidade += quantidade;
        itensVendaTemp[index].subtotal = itensVendaTemp[index].quantidade * itensVendaTemp[index].preco_unitario;
    } else {
        itensVendaTemp.push({
            produto_id: produtoId,
            produto_nome: produtoNome,
            quantidade: quantidade,
            preco_unitario: precoUnitario,
            subtotal: subtotal
        });
    }
    
    atualizarTabelaItensVenda();
    document.getElementById('venda-quantidade').value = 1;
}

function removerItemVenda(index) {
    itensVendaTemp.splice(index, 1);
    atualizarTabelaItensVenda();
}

function atualizarTabelaItensVenda() {
    const tbody = document.getElementById('itens-venda-lista');
    
    if (itensVendaTemp.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">Nenhum item adicionado</td></tr>';
        document.getElementById('venda-total').textContent = 'R$ 0,00';
        return;
    }
    
    tbody.innerHTML = '';
    let total = 0;
    
    itensVendaTemp.forEach((item, index) => {
        total += item.subtotal;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.produto_nome}</td>
            <td>${item.quantidade}</td>
            <td>R$ ${item.preco_unitario.toFixed(2)}</td>
            <td>R$ ${item.subtotal.toFixed(2)}</td>
            <td><button class="btn btn-danger btn-sm" onclick="removerItemVenda(${index})">🗑️</button></td>
        `;
        tbody.appendChild(tr);
    });
    
    document.getElementById('venda-total').textContent = `R$ ${total.toFixed(2)}`;
}

// Formulário de venda
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('form-venda').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (itensVendaTemp.length === 0) {
            mostrarMensagem('Adicione pelo menos um item à venda', 'warning');
            return;
        }
        
        const clienteId = document.getElementById('venda-cliente').value || null;
        const formaPagamento = document.getElementById('venda-pagamento').value;
        const observacoes = document.getElementById('venda-observacoes').value;
        
        const valorTotal = itensVendaTemp.reduce((sum, item) => sum + item.subtotal, 0);
        
        const dados = {
            cliente_id: clienteId,
            valor_total: valorTotal,
            forma_pagamento: formaPagamento,
            observacoes: observacoes,
            itens: itensVendaTemp
        };
        
        try {
            const response = await fetch('/venda/adicionar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            });
            
            if (response.ok) {
                mostrarMensagem('Venda registrada com sucesso!', 'success');
                fecharModalVenda();
                carregarVendas();
                carregarProdutos(); // Atualizar estoque na lista de produtos
            } else {
                const error = await response.json();
                mostrarMensagem(error.error || 'Erro ao registrar venda', 'danger');
            }
        } catch (error) {
            mostrarMensagem('Erro ao registrar venda', 'danger');
        }
    });
});

// Ver detalhes da venda
async function verDetalhesVenda(id) {
    try {
        const response = await fetch(`/venda/${id}`);
        const venda = await response.json();
        
        const data = new Date(venda.data_venda).toLocaleString('pt-BR');
        
        let html = `
            <h2>💰 Detalhes da Venda #${venda.id}</h2>
            <div class="info-box">
                <p><strong>Data:</strong> ${data}</p>
                <p><strong>Cliente:</strong> ${venda.cliente_nome || 'Venda sem cadastro'}</p>
                <p><strong>Forma de Pagamento:</strong> ${venda.forma_pagamento || '-'}</p>
                <p><strong>Observações:</strong> ${venda.observacoes || '-'}</p>
            </div>
            
            <h3>Itens:</h3>
            <table class="table">
                <thead>
                    <tr>
                        <th>Produto</th>
                        <th>Quantidade</th>
                        <th>Preço Unit.</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        venda.itens.forEach(item => {
            html += `
                <tr>
                    <td>${item.produto_nome}</td>
                    <td>${item.quantidade}</td>
                    <td>R$ ${item.preco_unitario.toFixed(2)}</td>
                    <td>R$ ${item.subtotal.toFixed(2)}</td>
                </tr>
            `;
        });
        
        html += `
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" class="text-right"><strong>TOTAL:</strong></td>
                        <td><strong>R$ ${venda.valor_total.toFixed(2)}</strong></td>
                    </tr>
                </tfoot>
            </table>
        `;
        
        document.getElementById('conteudo-detalhes-venda').innerHTML = html;
        document.getElementById('modal-detalhes-venda').classList.add('active');
    } catch (error) {
        mostrarMensagem('Erro ao carregar detalhes', 'danger');
    }
}

function fecharModalDetalhes() {
    document.getElementById('modal-detalhes-venda').classList.remove('active');
}

// Atualizar função mostrarSecao original
const mostrarSecaoOriginal = window.mostrarSecao;
window.mostrarSecao = function(secao) {
    mostrarSecaoOriginal(secao);
    
    if (secao === 'clientes') {
        carregarClientes();
    } else if (secao === 'vendas') {
        carregarVendas();
    }
};
