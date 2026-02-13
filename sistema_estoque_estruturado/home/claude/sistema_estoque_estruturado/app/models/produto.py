"""
Model de Produto
"""
from datetime import datetime
from app.utils.database import get_db_connection

class Produto:
    """Classe modelo para Produto"""
    
    @staticmethod
    def listar_todos():
        """Lista todos os produtos"""
        conn = get_db_connection()
        produtos = conn.execute('SELECT * FROM produtos ORDER BY nome').fetchall()
        conn.close()
        return [dict(p) for p in produtos]
    
    @staticmethod
    def buscar_por_id(produto_id):
        """Busca produto por ID"""
        conn = get_db_connection()
        produto = conn.execute('SELECT * FROM produtos WHERE id = ?', (produto_id,)).fetchone()
        conn.close()
        return dict(produto) if produto else None
    
    @staticmethod
    def adicionar(dados):
        """Adiciona novo produto"""
        conn = get_db_connection()
        
        # Verificar se código já existe
        existe = conn.execute('SELECT id FROM produtos WHERE codigo = ?', (dados['codigo'],)).fetchone()
        if existe:
            conn.close()
            return {'error': 'Código já existe'}, False
        
        data_entrada = datetime.now().strftime("%Y-%m-%d")
        
        conn.execute('''
            INSERT INTO produtos (codigo, nome, categoria, preco_custo, preco_venda, quantidade, validade, transportadora, data_entrada)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            dados['codigo'],
            dados['nome'],
            dados['categoria'],
            dados['preco_custo'],
            dados['preco_venda'],
            dados['quantidade'],
            dados.get('validade'),
            dados.get('transportadora'),
            data_entrada
        ))
        
        conn.commit()
        conn.close()
        return {'message': 'Produto adicionado com sucesso!'}, True
    
    @staticmethod
    def atualizar(produto_id, dados):
        """Atualiza produto existente"""
        conn = get_db_connection()
        
        conn.execute('''
            UPDATE produtos 
            SET nome = ?, categoria = ?, preco_custo = ?, preco_venda = ?, 
                quantidade = ?, validade = ?, transportadora = ?
            WHERE id = ?
        ''', (
            dados['nome'],
            dados['categoria'],
            dados['preco_custo'],
            dados['preco_venda'],
            dados['quantidade'],
            dados.get('validade'),
            dados.get('transportadora'),
            produto_id
        ))
        
        conn.commit()
        conn.close()
        return {'message': 'Produto atualizado com sucesso!'}, True
    
    @staticmethod
    def atualizar_quantidade(produto_id, quantidade, operacao):
        """Atualiza quantidade do produto"""
        conn = get_db_connection()
        
        produto = conn.execute('SELECT quantidade FROM produtos WHERE id = ?', (produto_id,)).fetchone()
        
        if not produto:
            conn.close()
            return {'error': 'Produto não encontrado'}, False
        
        quantidade_atual = produto['quantidade']
        
        if operacao == 'adicionar':
            nova_quantidade = quantidade_atual + quantidade
        elif operacao == 'remover':
            if quantidade_atual < quantidade:
                conn.close()
                return {'error': 'Quantidade insuficiente em estoque'}, False
            nova_quantidade = quantidade_atual - quantidade
        else:
            conn.close()
            return {'error': 'Operação inválida'}, False
        
        conn.execute('UPDATE produtos SET quantidade = ? WHERE id = ?', (nova_quantidade, produto_id))
        conn.commit()
        conn.close()
        
        return {'message': 'Quantidade atualizada!', 'nova_quantidade': nova_quantidade}, True
    
    @staticmethod
    def deletar(produto_id):
        """Deleta produto"""
        conn = get_db_connection()
        conn.execute('DELETE FROM produtos WHERE id = ?', (produto_id,))
        conn.commit()
        conn.close()
        return {'message': 'Produto removido com sucesso!'}, True
    
    @staticmethod
    def listar_categorias():
        """Lista todas as categorias únicas"""
        conn = get_db_connection()
        categorias = conn.execute('SELECT DISTINCT categoria FROM produtos ORDER BY categoria').fetchall()
        conn.close()
        return [c['categoria'] for c in categorias]
