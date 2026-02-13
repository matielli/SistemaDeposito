"""
Model de Cliente
"""
from datetime import datetime
from app.utils.database import get_db_connection

class Cliente:
    """Classe modelo para Cliente"""
    
    @staticmethod
    def listar_todos():
        """Lista todos os clientes"""
        conn = get_db_connection()
        clientes = conn.execute('SELECT * FROM clientes ORDER BY nome').fetchall()
        conn.close()
        return [dict(c) for c in clientes]
    
    @staticmethod
    def buscar_por_id(cliente_id):
        """Busca cliente por ID"""
        conn = get_db_connection()
        cliente = conn.execute('SELECT * FROM clientes WHERE id = ?', (cliente_id,)).fetchone()
        conn.close()
        return dict(cliente) if cliente else None
    
    @staticmethod
    def adicionar(dados):
        """Adiciona novo cliente"""
        conn = get_db_connection()
        data_cadastro = datetime.now().strftime("%Y-%m-%d")
        
        conn.execute('''
            INSERT INTO clientes (nome, cpf_cnpj, telefone, email, endereco, cidade, estado, data_cadastro)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            dados['nome'],
            dados.get('cpf_cnpj'),
            dados.get('telefone'),
            dados.get('email'),
            dados.get('endereco'),
            dados.get('cidade'),
            dados.get('estado'),
            data_cadastro
        ))
        
        conn.commit()
        conn.close()
        return {'message': 'Cliente adicionado com sucesso!'}, True
    
    @staticmethod
    def atualizar(cliente_id, dados):
        """Atualiza cliente existente"""
        conn = get_db_connection()
        
        conn.execute('''
            UPDATE clientes 
            SET nome = ?, cpf_cnpj = ?, telefone = ?, email = ?, 
                endereco = ?, cidade = ?, estado = ?
            WHERE id = ?
        ''', (
            dados['nome'],
            dados.get('cpf_cnpj'),
            dados.get('telefone'),
            dados.get('email'),
            dados.get('endereco'),
            dados.get('cidade'),
            dados.get('estado'),
            cliente_id
        ))
        
        conn.commit()
        conn.close()
        return {'message': 'Cliente atualizado com sucesso!'}, True
    
    @staticmethod
    def deletar(cliente_id):
        """Deleta cliente"""
        conn = get_db_connection()
        conn.execute('DELETE FROM clientes WHERE id = ?', (cliente_id,))
        conn.commit()
        conn.close()
        return {'message': 'Cliente removido com sucesso!'}, True
