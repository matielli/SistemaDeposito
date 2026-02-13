// ==================== VARIÁVEIS GLOBAIS ====================
let produtosCache = [];
let categoriasCache = [];

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', function() {
    carregarProdutos();
    carregarCategorias();
    configurarFormularios();
});

// ==================== NAVEGAÇÃO ENTRE SEÇÕES ====================
function mostrarSecao(secao) {
    // Remover active de todas as seções
    document.querySelectorAll('.secao').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    // Ativar seção selecionada
    document.getElementById(`secao-${secao}`).classList.add('active');
    event.target.classList.add('active');
    
    // Recarregar dados se necessário
    if (secao === 'produtos') {
        carregarProdutos();
    } else if (secao === 'movimento') {
        carregarProdutosSelect();
    }
}

// ==================== CARREGAR DADOS ====================
async function carregarProdutos() {
    try {
        const response = await fetch('/produtos');
        const produtos = await response.json();
        produtosCache = produtos;
        exibirProdutos(produtos);
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        mostrarMensagem('Erro ao carregar produtos', 'danger');
    }
}

async function carregarCategorias() {
    try {
        const response = await fetch('/categorias');
        const categorias = await response.json();
        categoriasCache = categorias;
        
        // Atualizar filtro de categorias
        const select = document.getElementById('filtro-categoria');
        select.innerHTML = '<option value="">Todas as categorias</option>';
        categorias.forEach(cat => {
            select.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
        
        // Atualizar datalist
        const datalist = document.getElementById('categorias-list');
        datalist.innerHTML = '';
        categorias.forEach(cat => {
            datalist.innerHTML += `<option value="${cat}">`;
        });
    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
    }
}

async function carregarProdutosSelect() {
    try {
        const response = await fetch('/produtos');
        const produtos = await response.json();
        
        const select = document.getElementById('produto-movimento');
        select.innerHTML = '<option value="">Selecione um produto...</option>';
        
        produtos.forEach(p => {
            select.innerHTML += `<option value="${p.id}" data-estoque="${p.quantidade}">${p.codigo} - ${p.nome}</option>`;
        });
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
    }
}

// ==================== EXIBIR PRODUTOS NA TABELA ====================
function exibirProdutos(produtos) {
    const tbody = document.getElementById('lista-produtos');
    
    if (produtos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">Nenhum produto cadastrado</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    
    produtos.forEach(produto => {
        const tr = document.createElement('tr');
        
        // Status de validade
        let statusValidade = '';
        if (produto.dias_vencimento !== null) {
            if (produto.status_validade === 'vencido') {
                statusValidade = `<span class="status-vencido">VENCIDO (${Math.abs(produto.dias_vencimento)}d)</span>`;
            } else if (produto.status_validade === 'proximo') {
                statusValidade = `<span class="status-proximo">${produto.dias_vencimento} dias</span>`;
            } else {
                statusValidade = `<span class="status-ok">${produto.dias_vencimento} dias</span>`;
            }
        } else {
            statusValidade = '<span class="status-ok">-</span>';
        }
        
        tr.innerHTML = `
            <td>${produto.codigo}</td>
            <td>${produto.nome}</td>
            <td>${produto.categoria}</td>
            <td>${produto.quantidade}</td>
            <td>R$ ${produto.preco_custo.toFixed(2)}</td>
            <td>R$ ${produto.preco_venda.toFixed(2)}</td>
            <td>${produto.margem_lucro.toFixed(1)}%</td>
            <td>${statusValidade}</td>
            <td>
                <div class="btn-group">
                    <button class="btn btn-info btn-sm" onclick="editarProduto(${produto.id})">✏️</button>
                    <button class="btn btn-danger btn-sm" onclick="deletarProduto(${produto.id}, '${produto.nome}')">🗑️</button>
                </div>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
}

// ==================== FILTRAR PRODUTOS ====================
function filtrarProdutos() {
    const busca = document.getElementById('busca-produto').value.toLowerCase();
    const categoria = document.getElementById('filtro-categoria').value;
    
    let produtosFiltrados = produtosCache;
    
    if (busca) {
        produtosFiltrados = produtosFiltrados.filter(p => 
            p.nome.toLowerCase().includes(busca) || 
            p.codigo.toLowerCase().includes(busca)
        );
    }
    
    if (categoria) {
        produtosFiltrados = produtosFiltrados.filter(p => p.categoria === categoria);
    }
    
    exibirProdutos(produtosFiltrados);
}

// ==================== FORMULÁRIOS ====================
function configurarFormularios() {
    // Formulário de adicionar
    document.getElementById('form-adicionar').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const dados = {
            codigo: document.getElementById('codigo').value,
            nome: document.getElementById('nome').value,
            categoria: document.getElementById('categoria').value,
            quantidade: parseInt(document.getElementById('quantidade').value),
            preco_custo: parseFloat(document.getElementById('preco-custo').value),
            preco_venda: parseFloat(document.getElementById('preco-venda').value),
            validade: document.getElementById('validade').value || null,
            transportadora: document.getElementById('transportadora').value || null
        };
        
        try {
            const response = await fetch('/produto/adicionar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            });
            
            if (response.ok) {
                mostrarMensagem('Produto adicionado com sucesso!', 'success');
                this.reset();
                carregarProdutos();
                carregarCategorias();
            } else {
                const error = await response.json();
                mostrarMensagem(error.error || 'Erro ao adicionar produto', 'danger');
            }
        } catch (error) {
            mostrarMensagem('Erro ao adicionar produto', 'danger');
        }
    });
    
    // Formulário de editar
    document.getElementById('form-editar').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const id = document.getElementById('edit-id').value;
        const dados = {
            nome: document.getElementById('edit-nome').value,
            categoria: document.getElementById('edit-categoria').value,
            quantidade: parseInt(document.getElementById('edit-quantidade').value),
            preco_custo: parseFloat(document.getElementById('edit-preco-custo').value),
            preco_venda: parseFloat(document.getElementById('edit-preco-venda').value),
            validade: document.getElementById('edit-validade').value || null,
            transportadora: document.getElementById('edit-transportadora').value || null
        };
        
        try {
            const response = await fetch(`/produto/atualizar/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            });
            
            if (response.ok) {
                mostrarMensagem('Produto atualizado com sucesso!', 'success');
                fecharModal();
                carregarProdutos();
            } else {
                mostrarMensagem('Erro ao atualizar produto', 'danger');
            }
        } catch (error) {
            mostrarMensagem('Erro ao atualizar produto', 'danger');
        }
    });
}

// ==================== EDITAR PRODUTO ====================
async function editarProduto(id) {
    try {
        const response = await fetch(`/produto/${id}`);
        const produto = await response.json();
        
        document.getElementById('edit-id').value = produto.id;
        document.getElementById('edit-codigo').value = produto.codigo;
        document.getElementById('edit-nome').value = produto.nome;
        document.getElementById('edit-categoria').value = produto.categoria;
        document.getElementById('edit-quantidade').value = produto.quantidade;
        document.getElementById('edit-preco-custo').value = produto.preco_custo;
        document.getElementById('edit-preco-venda').value = produto.preco_venda;
        document.getElementById('edit-validade').value = produto.validade || '';
        document.getElementById('edit-transportadora').value = produto.transportadora || '';
        
        abrirModal();
    } catch (error) {
        mostrarMensagem('Erro ao carregar produto', 'danger');
    }
}

// ==================== DELETAR PRODUTO ====================
async function deletarProduto(id, nome) {
    if (!confirm(`Tem certeza que deseja deletar o produto "${nome}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/produto/deletar/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            mostrarMensagem('Produto removido com sucesso!', 'success');
            carregarProdutos();
        } else {
            mostrarMensagem('Erro ao remover produto', 'danger');
        }
    } catch (error) {
        mostrarMensagem('Erro ao remover produto', 'danger');
    }
}

// ==================== MOVIMENTAÇÃO DE ESTOQUE ====================
function carregarInfoProduto() {
    const select = document.getElementById('produto-movimento');
    const option = select.options[select.selectedIndex];
    
    if (option.value) {
        const estoque = option.getAttribute('data-estoque');
        document.getElementById('estoque-atual').textContent = estoque;
        document.getElementById('info-produto').style.display = 'block';
    } else {
        document.getElementById('info-produto').style.display = 'none';
    }
}

async function registrarMovimento() {
    const produtoId = document.getElementById('produto-movimento').value;
    const tipo = document.getElementById('tipo-movimento').value;
    const quantidade = parseInt(document.getElementById('qtde-movimento').value);
    
    if (!produtoId || !quantidade) {
        mostrarMensagem('Preencha todos os campos', 'warning');
        return;
    }
    
    try {
        const response = await fetch(`/produto/quantidade/${produtoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                operacao: tipo,
                quantidade: quantidade
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            mostrarMensagem(`Movimento registrado! Nova quantidade: ${result.nova_quantidade}`, 'success');
            document.getElementById('qtde-movimento').value = '';
            carregarProdutosSelect();
            carregarInfoProduto();
        } else {
            mostrarMensagem(result.error || 'Erro ao registrar movimento', 'danger');
        }
    } catch (error) {
        mostrarMensagem('Erro ao registrar movimento', 'danger');
    }
}

// ==================== RELATÓRIOS ====================
async function mostrarRelatorio(tipo) {
    const resultado = document.getElementById('resultado-relatorio');
    resultado.innerHTML = '<p>Carregando...</p>';
    
    try {
        if (tipo === 'financeiro') {
            await relatorioFinanceiro(resultado);
        } else if (tipo === 'validades') {
            await relatorioValidades(resultado);
        } else if (tipo === 'estoque-baixo') {
            await relatorioEstoqueBaixo(resultado);
        } else if (tipo === 'categorias') {
            await relatorioCategorias(resultado);
        } else if (tipo === 'compras-clientes') {
            await relatorioComprasClientes(resultado);
        }
    } catch (error) {
        resultado.innerHTML = '<p class="alert alert-danger">Erro ao gerar relatório</p>';
    }
}

async function relatorioFinanceiro(elemento) {
    const response = await fetch('/relatorios/financeiro');
    const dados = await response.json();
    
    elemento.innerHTML = `
        <h3>💰 Relatório Financeiro</h3>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>Valor Investido</h3>
                <p>R$ ${dados.valor_custo.toFixed(2)}</p>
            </div>
            <div class="stat-card">
                <h3>Valor de Venda</h3>
                <p>R$ ${dados.valor_venda.toFixed(2)}</p>
            </div>
            <div class="stat-card">
                <h3>Lucro Potencial</h3>
                <p>R$ ${dados.lucro_potencial.toFixed(2)}</p>
            </div>
            <div class="stat-card">
                <h3>Margem Média</h3>
                <p>${dados.margem_media.toFixed(1)}%</p>
            </div>
            <div class="stat-card">
                <h3>Total de Produtos</h3>
                <p>${dados.total_produtos}</p>
            </div>
            <div class="stat-card">
                <h3>Total de Unidades</h3>
                <p>${dados.total_unidades}</p>
            </div>
        </div>
    `;
}

async function relatorioValidades(elemento) {
    const response = await fetch('/relatorios/validades');
    const dados = await response.json();
    
    let html = '<h3>⚠️ Relatório de Validades</h3>';
    
    if (dados.vencidos.length > 0) {
        html += '<div class="alert alert-danger"><h4>Produtos Vencidos</h4><ul>';
        dados.vencidos.forEach(p => {
            html += `<li>${p.nome} (${p.codigo}) - Vencido há ${Math.abs(p.dias_vencimento)} dias</li>`;
        });
        html += '</ul></div>';
    }
    
    if (dados.proximos.length > 0) {
        html += '<div class="alert alert-warning"><h4>Produtos Próximos ao Vencimento (7 dias)</h4><ul>';
        dados.proximos.forEach(p => {
            html += `<li>${p.nome} (${p.codigo}) - Vence em ${p.dias_vencimento} dias</li>`;
        });
        html += '</ul></div>';
    }
    
    if (dados.vencidos.length === 0 && dados.proximos.length === 0) {
        html += '<div class="alert alert-success">✓ Nenhum produto vencido ou próximo ao vencimento!</div>';
    }
    
    elemento.innerHTML = html;
}

async function relatorioEstoqueBaixo(elemento) {
    const response = await fetch('/relatorios/estoque-baixo?minimo=10');
    const produtos = await response.json();
    
    let html = '<h3>📉 Relatório de Estoque Baixo (mínimo: 10 unidades)</h3>';
    
    if (produtos.length > 0) {
        html += '<div class="alert alert-warning"><ul>';
        produtos.forEach(p => {
            html += `<li>${p.nome} (${p.codigo}) - Estoque: ${p.quantidade} unidades</li>`;
        });
        html += '</ul></div>';
    } else {
        html += '<div class="alert alert-success">✓ Todos os produtos estão com estoque adequado!</div>';
    }
    
    elemento.innerHTML = html;
}

async function relatorioCategorias(elemento) {
    const response = await fetch('/relatorios/por-categoria');
    const categorias = await response.json();
    
    let html = '<h3>📂 Relatório por Categoria</h3>';
    
    categorias.forEach(cat => {
        html += `
            <div class="alert alert-info">
                <h4>${cat.categoria}</h4>
                <p><strong>Total de produtos:</strong> ${cat.total_produtos}</p>
                <p><strong>Total de unidades:</strong> ${cat.total_unidades}</p>
                <p><strong>Valor total:</strong> R$ ${cat.valor_total.toFixed(2)}</p>
            </div>
        `;
    });
    
    elemento.innerHTML = html;
}

async function relatorioComprasClientes(elemento) {
    const response = await fetch('/relatorios/compras-por-cliente');
    const clientes = await response.json();
    
    let html = '<h3>👥 Relatório de Compras por Cliente</h3>';
    
    if (clientes.length === 0) {
        html += '<div class="alert alert-warning">Nenhum cliente com compras registradas</div>';
        elemento.innerHTML = html;
        return;
    }
    
    html += `
        <p class="mb-20">Clique em um cliente para ver o histórico detalhado de compras</p>
        <div class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Cliente</th>
                        <th>Total de Compras</th>
                        <th>Total Gasto</th>
                        <th>Ação</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    clientes.forEach(c => {
        html += `
            <tr>
                <td>${c.nome}</td>
                <td>${c.total_compras}</td>
                <td>R$ ${c.total_gasto.toFixed(2)}</td>
                <td><button class="btn btn-info btn-sm" onclick="verHistoricoCliente(${c.id})">📋 Ver Histórico</button></td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    elemento.innerHTML = html;
}

async function verHistoricoCliente(clienteId) {
    try {
        const response = await fetch(`/relatorios/historico-cliente/${clienteId}`);
        const data = await response.json();
        
        let html = `
            <h2>📋 Histórico de Compras</h2>
            <div class="info-box">
                <p><strong>Cliente:</strong> ${data.cliente.nome}</p>
                <p><strong>CPF/CNPJ:</strong> ${data.cliente.cpf_cnpj || '-'}</p>
                <p><strong>Telefone:</strong> ${data.cliente.telefone || '-'}</p>
            </div>
            
            <div class="stats-grid mb-20">
                <div class="stat-card">
                    <h3>Total de Compras</h3>
                    <p>${data.estatisticas.total_vendas}</p>
                </div>
                <div class="stat-card">
                    <h3>Total Gasto</h3>
                    <p>R$ ${data.estatisticas.valor_total.toFixed(2)}</p>
                </div>
                <div class="stat-card">
                    <h3>Ticket Médio</h3>
                    <p>R$ ${data.estatisticas.ticket_medio.toFixed(2)}</p>
                </div>
            </div>
            
            <h3>Histórico de Compras</h3>
        `;
        
        if (data.vendas.length === 0) {
            html += '<p class="alert alert-warning">Nenhuma compra registrada</p>';
        } else {
            data.vendas.forEach(venda => {
                const dataVenda = new Date(venda.data_venda).toLocaleString('pt-BR');
                
                html += `
                    <div class="alert alert-info">
                        <h4>Venda #${venda.id} - ${dataVenda}</h4>
                        <p><strong>Valor Total:</strong> R$ ${venda.valor_total.toFixed(2)}</p>
                        <p><strong>Forma de Pagamento:</strong> ${venda.forma_pagamento || '-'}</p>
                        ${venda.observacoes ? `<p><strong>Observações:</strong> ${venda.observacoes}</p>` : ''}
                        
                        <table class="table mt-20">
                            <thead>
                                <tr>
                                    <th>Produto</th>
                                    <th>Código</th>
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
                            <td>${item.produto_codigo}</td>
                            <td>${item.quantidade}</td>
                            <td>R$ ${item.preco_unitario.toFixed(2)}</td>
                            <td>R$ ${item.subtotal.toFixed(2)}</td>
                        </tr>
                    `;
                });
                
                html += `
                            </tbody>
                        </table>
                    </div>
                `;
            });
        }
        
        // Mostrar em um modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content modal-large">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                ${html}
            </div>
        `;
        document.body.appendChild(modal);
        
        // Fechar ao clicar fora
        modal.onclick = function(event) {
            if (event.target === modal) {
                modal.remove();
            }
        };
        
    } catch (error) {
        mostrarMensagem('Erro ao carregar histórico', 'danger');
    }
}

// ==================== MODAL ====================
function abrirModal() {
    document.getElementById('modal-editar').classList.add('active');
}

function fecharModal() {
    document.getElementById('modal-editar').classList.remove('active');
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('modal-editar');
    if (event.target === modal) {
        fecharModal();
    }
}

// ==================== MENSAGENS ====================
function mostrarMensagem(texto, tipo) {
    // Criar elemento de mensagem
    const div = document.createElement('div');
    div.className = `alert alert-${tipo}`;
    div.textContent = texto;
    div.style.position = 'fixed';
    div.style.top = '80px';
    div.style.right = '20px';
    div.style.zIndex = '9999';
    div.style.minWidth = '300px';
    div.style.animation = 'slideIn 0.3s';
    
    document.body.appendChild(div);
    
    // Remover após 3 segundos
    setTimeout(() => {
        div.style.animation = 'fadeOut 0.3s';
        setTimeout(() => div.remove(), 300);
    }, 3000);
}
