"""
Rotas para Clientes
"""
from flask import Blueprint, request, jsonify
from app.models.cliente import Cliente

clientes_bp = Blueprint('clientes', __name__, url_prefix='/cliente')

@clientes_bp.route('s', methods=['GET'])
def listar_clientes():
    """Lista todos os clientes"""
    clientes = Cliente.listar_todos()
    return jsonify(clientes)

@clientes_bp.route('/<int:id>', methods=['GET'])
def obter_cliente(id):
    """Obtém cliente por ID"""
    cliente = Cliente.buscar_por_id(id)
    
    if cliente:
        return jsonify(cliente)
    else:
        return jsonify({'error': 'Cliente não encontrado'}), 404

@clientes_bp.route('/adicionar', methods=['POST'])
def adicionar_cliente():
    """Adiciona novo cliente"""
    dados = request.json
    
    try:
        resultado, sucesso = Cliente.adicionar(dados)
        
        if sucesso:
            return jsonify(resultado), 201
        else:
            return jsonify(resultado), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@clientes_bp.route('/atualizar/<int:id>', methods=['PUT'])
def atualizar_cliente(id):
    """Atualiza cliente"""
    dados = request.json
    
    try:
        resultado, sucesso = Cliente.atualizar(id, dados)
        return jsonify(resultado)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@clientes_bp.route('/deletar/<int:id>', methods=['DELETE'])
def deletar_cliente(id):
    """Deleta cliente"""
    try:
        resultado, sucesso = Cliente.deletar(id)
        return jsonify(resultado)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
