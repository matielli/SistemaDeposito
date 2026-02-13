"""
Rotas para Vendas
"""
from flask import Blueprint, request, jsonify
from app.models.venda import Venda

vendas_bp = Blueprint('vendas', __name__, url_prefix='/venda')

@vendas_bp.route('s', methods=['GET'])
def listar_vendas():
    """Lista todas as vendas"""
    vendas = Venda.listar_todas()
    return jsonify(vendas)

@vendas_bp.route('/<int:id>', methods=['GET'])
def obter_venda(id):
    """Obtém venda por ID"""
    venda = Venda.buscar_por_id(id)
    
    if venda:
        return jsonify(venda)
    else:
        return jsonify({'error': 'Venda não encontrada'}), 404

@vendas_bp.route('/adicionar', methods=['POST'])
def adicionar_venda():
    """Adiciona nova venda"""
    dados = request.json
    
    try:
        resultado, sucesso = Venda.adicionar(dados)
        
        if sucesso:
            return jsonify(resultado), 201
        else:
            return jsonify(resultado), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@vendas_bp.route('s/relatorio', methods=['GET'])
def relatorio_vendas():
    """Relatório de vendas"""
    data_inicio = request.args.get('inicio')
    data_fim = request.args.get('fim')
    
    resultado = Venda.relatorio_por_periodo(data_inicio, data_fim)
    return jsonify(resultado)

@vendas_bp.route('s/produtos-mais-vendidos', methods=['GET'])
def produtos_mais_vendidos():
    """Produtos mais vendidos"""
    limite = request.args.get('limite', 10, type=int)
    produtos = Venda.produtos_mais_vendidos(limite)
    return jsonify(produtos)
