"""
Rotas para Produtos
"""
from flask import Blueprint, request, jsonify
from app.models.produto import Produto
from datetime import datetime

produtos_bp = Blueprint('produtos', __name__, url_prefix='/produto')

@produtos_bp.route('s', methods=['GET'])
def listar_produtos():
    """Lista todos os produtos"""
    produtos = Produto.listar_todos()
    
    # Adicionar cálculos
    for produto in produtos:
        # Margem de lucro
        if produto['preco_custo'] > 0:
            produto['margem_lucro'] = ((produto['preco_venda'] - produto['preco_custo']) / produto['preco_custo']) * 100
        else:
            produto['margem_lucro'] = 0
        
        # Dias para vencer
        if produto['validade']:
            try:
                data_validade = datetime.strptime(produto['validade'], "%Y-%m-%d")
                data_atual = datetime.now()
                dias = (data_validade - data_atual).days
                produto['dias_vencimento'] = dias
                produto['status_validade'] = 'vencido' if dias < 0 else ('proximo' if dias <= 7 else 'ok')
            except:
                produto['dias_vencimento'] = None
                produto['status_validade'] = 'ok'
        else:
            produto['dias_vencimento'] = None
            produto['status_validade'] = 'ok'
    
    return jsonify(produtos)

@produtos_bp.route('/<int:id>', methods=['GET'])
def obter_produto(id):
    """Obtém produto por ID"""
    produto = Produto.buscar_por_id(id)
    
    if produto:
        return jsonify(produto)
    else:
        return jsonify({'error': 'Produto não encontrado'}), 404

@produtos_bp.route('/adicionar', methods=['POST'])
def adicionar_produto():
    """Adiciona novo produto"""
    dados = request.json
    
    try:
        resultado, sucesso = Produto.adicionar(dados)
        
        if sucesso:
            return jsonify(resultado), 201
        else:
            return jsonify(resultado), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@produtos_bp.route('/atualizar/<int:id>', methods=['PUT'])
def atualizar_produto(id):
    """Atualiza produto"""
    dados = request.json
    
    try:
        resultado, sucesso = Produto.atualizar(id, dados)
        return jsonify(resultado)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@produtos_bp.route('/quantidade/<int:id>', methods=['PUT'])
def atualizar_quantidade(id):
    """Atualiza quantidade"""
    dados = request.json
    operacao = dados.get('operacao')
    quantidade = dados.get('quantidade', 0)
    
    try:
        resultado, sucesso = Produto.atualizar_quantidade(id, quantidade, operacao)
        
        if sucesso:
            return jsonify(resultado)
        else:
            return jsonify(resultado), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@produtos_bp.route('/deletar/<int:id>', methods=['DELETE'])
def deletar_produto(id):
    """Deleta produto"""
    try:
        resultado, sucesso = Produto.deletar(id)
        return jsonify(resultado)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@produtos_bp.route('/categorias', methods=['GET'])
def listar_categorias():
    """Lista categorias"""
    categorias = Produto.listar_categorias()
    return jsonify(categorias)
