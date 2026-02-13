"""
Rotas para Relatórios
"""
from flask import Blueprint, request, jsonify
from datetime import datetime
from app.utils.database import get_db_connection
from config.settings import Config

relatorios_bp = Blueprint('relatorios', __name__, url_prefix='/relatorios')

@relatorios_bp.route('/validades', methods=['GET'])
def relatorio_validades():
    """Relatório de validades"""
    conn = get_db_connection()
    produtos = conn.execute('SELECT * FROM produtos WHERE validade IS NOT NULL').fetchall()
    conn.close()
    
    vencidos = []
    proximos = []
    
    for produto in produtos:
        p_dict = dict(produto)
        try:
            data_validade = datetime.strptime(p_dict['validade'], "%Y-%m-%d")
            data_atual = datetime.now()
            dias = (data_validade - data_atual).days
            p_dict['dias_vencimento'] = dias
            
            if dias < 0:
                vencidos.append(p_dict)
            elif dias <= Config.DIAS_ALERTA_VENCIMENTO:
                proximos.append(p_dict)
        except:
            pass
    
    return jsonify({
        'vencidos': vencidos,
        'proximos': proximos
    })

@relatorios_bp.route('/estoque-baixo', methods=['GET'])
def relatorio_estoque_baixo():
    """Relatório de estoque baixo"""
    quantidade_minima = request.args.get('minimo', Config.QUANTIDADE_MINIMA_ESTOQUE, type=int)
    
    conn = get_db_connection()
    produtos = conn.execute(
        'SELECT * FROM produtos WHERE quantidade <= ? ORDER BY quantidade',
        (quantidade_minima,)
    ).fetchall()
    conn.close()
    
    return jsonify([dict(p) for p in produtos])

@relatorios_bp.route('/financeiro', methods=['GET'])
def relatorio_financeiro():
    """Relatório financeiro"""
    conn = get_db_connection()
    produtos = conn.execute('SELECT * FROM produtos').fetchall()
    conn.close()
    
    valor_custo = sum(p['preco_custo'] * p['quantidade'] for p in produtos)
    valor_venda = sum(p['preco_venda'] * p['quantidade'] for p in produtos)
    lucro_potencial = valor_venda - valor_custo
    
    total_produtos = len(produtos)
    total_unidades = sum(p['quantidade'] for p in produtos)
    
    margem_media = (lucro_potencial / valor_custo * 100) if valor_custo > 0 else 0
    
    return jsonify({
        'valor_custo': valor_custo,
        'valor_venda': valor_venda,
        'lucro_potencial': lucro_potencial,
        'margem_media': margem_media,
        'total_produtos': total_produtos,
        'total_unidades': total_unidades
    })

@relatorios_bp.route('/por-categoria', methods=['GET'])
def relatorio_por_categoria():
    """Relatório por categoria"""
    conn = get_db_connection()
    categorias = conn.execute('SELECT DISTINCT categoria FROM produtos ORDER BY categoria').fetchall()
    
    resultado = []
    for cat in categorias:
        produtos = conn.execute(
            'SELECT * FROM produtos WHERE categoria = ?',
            (cat['categoria'],)
        ).fetchall()
        
        produtos_list = [dict(p) for p in produtos]
        valor_total = sum(p['preco_venda'] * p['quantidade'] for p in produtos_list)
        qtde_total = sum(p['quantidade'] for p in produtos_list)
        
        resultado.append({
            'categoria': cat['categoria'],
            'total_produtos': len(produtos_list),
            'total_unidades': qtde_total,
            'valor_total': valor_total,
            'produtos': produtos_list
        })
    
    conn.close()
    return jsonify(resultado)

@relatorios_bp.route('/compras-por-cliente', methods=['GET'])
def relatorio_compras_por_cliente():
    """Relatório de compras por cliente"""
    cliente_id = request.args.get('cliente_id', type=int)
    
    conn = get_db_connection()
    
    if cliente_id:
        cliente = conn.execute('SELECT * FROM clientes WHERE id = ?', (cliente_id,)).fetchone()
        
        if not cliente:
            conn.close()
            return jsonify({'error': 'Cliente não encontrado'}), 404
        
        vendas = conn.execute('''
            SELECT v.*, 
                   (SELECT GROUP_CONCAT(p.nome || ' (x' || iv.quantidade || ')', ', ')
                    FROM itens_venda iv
                    JOIN produtos p ON iv.produto_id = p.id
                    WHERE iv.venda_id = v.id) as produtos_comprados
            FROM vendas v
            WHERE v.cliente_id = ?
            ORDER BY v.data_venda DESC
        ''', (cliente_id,)).fetchall()
        
        vendas_list = [dict(v) for v in vendas]
        total_gasto = sum(v['valor_total'] for v in vendas_list)
        
        conn.close()
        
        return jsonify({
            'cliente': dict(cliente),
            'vendas': vendas_list,
            'total_vendas': len(vendas_list),
            'total_gasto': total_gasto
        })
    else:
        clientes = conn.execute('''
            SELECT c.*, 
                   COUNT(v.id) as total_compras,
                   COALESCE(SUM(v.valor_total), 0) as total_gasto
            FROM clientes c
            LEFT JOIN vendas v ON c.id = v.cliente_id
            GROUP BY c.id
            ORDER BY total_gasto DESC
        ''').fetchall()
        
        conn.close()
        
        return jsonify([dict(c) for c in clientes])

@relatorios_bp.route('/historico-cliente/<int:cliente_id>', methods=['GET'])
def historico_cliente_detalhado(cliente_id):
    """Histórico completo de compras de um cliente"""
    conn = get_db_connection()
    
    cliente = conn.execute('SELECT * FROM clientes WHERE id = ?', (cliente_id,)).fetchone()
    
    if not cliente:
        conn.close()
        return jsonify({'error': 'Cliente não encontrado'}), 404
    
    vendas = conn.execute('''
        SELECT v.id, v.data_venda, v.valor_total, v.forma_pagamento, v.observacoes
        FROM vendas v
        WHERE v.cliente_id = ?
        ORDER BY v.data_venda DESC
    ''', (cliente_id,)).fetchall()
    
    resultado = {
        'cliente': dict(cliente),
        'vendas': []
    }
    
    for venda in vendas:
        venda_dict = dict(venda)
        
        itens = conn.execute('''
            SELECT iv.quantidade, iv.preco_unitario, iv.subtotal,
                   p.nome as produto_nome, p.codigo as produto_codigo
            FROM itens_venda iv
            JOIN produtos p ON iv.produto_id = p.id
            WHERE iv.venda_id = ?
        ''', (venda['id'],)).fetchall()
        
        venda_dict['itens'] = [dict(i) for i in itens]
        resultado['vendas'].append(venda_dict)
    
    conn.close()
    
    # Estatísticas
    total_vendas = len(resultado['vendas'])
    valor_total = sum(v['valor_total'] for v in resultado['vendas'])
    ticket_medio = valor_total / total_vendas if total_vendas > 0 else 0
    
    resultado['estatisticas'] = {
        'total_vendas': total_vendas,
        'valor_total': valor_total,
        'ticket_medio': ticket_medio
    }
    
    return jsonify(resultado)
