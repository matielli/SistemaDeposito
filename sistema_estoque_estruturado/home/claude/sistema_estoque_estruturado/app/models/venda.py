"""
Model de Venda
"""
from datetime import datetime
from app.utils.database import get_db_connection

class Venda:
    """Classe modelo para Venda"""
    
    @staticmethod
    def listar_todas():
        """Lista todas as vendas"""
        conn = get_db_connection()
        vendas = conn.execute('''
            SELECT v.*, c.nome as cliente_nome 
            FROM vendas v
            LEFT JOIN clientes c ON v.cliente_id = c.id
            ORDER BY v.data_venda DESC
        ''').fetchall()
        conn.close()
        return [dict(v) for v in vendas]
    
    @staticmethod
    def buscar_por_id(venda_id):
        """Busca venda por ID com itens"""
        conn = get_db_connection()
        
        venda = conn.execute('''
            SELECT v.*, c.nome as cliente_nome, c.cpf_cnpj, c.telefone
            FROM vendas v
            LEFT JOIN clientes c ON v.cliente_id = c.id
            WHERE v.id = ?
        ''', (venda_id,)).fetchone()
        
        if not venda:
            conn.close()
            return None
        
        itens = conn.execute('''
            SELECT iv.*, p.nome as produto_nome, p.codigo as produto_codigo
            FROM itens_venda iv
            JOIN produtos p ON iv.produto_id = p.id
            WHERE iv.venda_id = ?
        ''', (venda_id,)).fetchall()
        
        conn.close()
        
        resultado = dict(venda)
        resultado['itens'] = [dict(i) for i in itens]
        
        return resultado
    
    @staticmethod
    def adicionar(dados):
        """Adiciona nova venda"""
        conn = get_db_connection()
        data_venda = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        cursor = conn.execute('''
            INSERT INTO vendas (cliente_id, data_venda, valor_total, forma_pagamento, observacoes)
            VALUES (?, ?, ?, ?, ?)
        ''', (
            dados.get('cliente_id'),
            data_venda,
            dados['valor_total'],
            dados.get('forma_pagamento'),
            dados.get('observacoes')
        ))
        
        venda_id = cursor.lastrowid
        
        # Inserir itens e atualizar estoque
        for item in dados['itens']:
            conn.execute('''
                INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)
            ''', (
                venda_id,
                item['produto_id'],
                item['quantidade'],
                item['preco_unitario'],
                item['subtotal']
            ))
            
            # Atualizar estoque
            conn.execute('''
                UPDATE produtos 
                SET quantidade = quantidade - ?
                WHERE id = ?
            ''', (item['quantidade'], item['produto_id']))
        
        conn.commit()
        conn.close()
        
        return {'message': 'Venda registrada com sucesso!', 'venda_id': venda_id}, True
    
    @staticmethod
    def relatorio_por_periodo(data_inicio=None, data_fim=None):
        """Relatório de vendas por período"""
        conn = get_db_connection()
        
        if data_inicio and data_fim:
            vendas = conn.execute('''
                SELECT v.*, c.nome as cliente_nome
                FROM vendas v
                LEFT JOIN clientes c ON v.cliente_id = c.id
                WHERE DATE(v.data_venda) BETWEEN ? AND ?
                ORDER BY v.data_venda DESC
            ''', (data_inicio, data_fim)).fetchall()
        else:
            vendas = conn.execute('''
                SELECT v.*, c.nome as cliente_nome
                FROM vendas v
                LEFT JOIN clientes c ON v.cliente_id = c.id
                ORDER BY v.data_venda DESC
                LIMIT 50
            ''').fetchall()
        
        vendas_list = [dict(v) for v in vendas]
        
        # Estatísticas
        total_vendas = len(vendas_list)
        valor_total = sum(v['valor_total'] for v in vendas_list)
        ticket_medio = valor_total / total_vendas if total_vendas > 0 else 0
        
        conn.close()
        
        return {
            'vendas': vendas_list,
            'estatisticas': {
                'total_vendas': total_vendas,
                'valor_total': valor_total,
                'ticket_medio': ticket_medio
            }
        }
    
    @staticmethod
    def produtos_mais_vendidos(limite=10):
        """Produtos mais vendidos"""
        conn = get_db_connection()
        produtos = conn.execute('''
            SELECT p.nome, p.codigo, SUM(iv.quantidade) as total_vendido,
                   SUM(iv.subtotal) as valor_total
            FROM itens_venda iv
            JOIN produtos p ON iv.produto_id = p.id
            GROUP BY p.id
            ORDER BY total_vendido DESC
            LIMIT ?
        ''', (limite,)).fetchall()
        conn.close()
        
        return [dict(p) for p in produtos]
