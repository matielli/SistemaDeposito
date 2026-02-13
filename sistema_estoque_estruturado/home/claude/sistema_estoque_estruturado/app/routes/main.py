"""
Rota principal
"""
from flask import Blueprint, render_template

main_bp = Blueprint('main', __name__)

@main_bp.route('/')
def index():
    """Página inicial"""
    return render_template('index.html')

@main_bp.route('/categorias')
def categorias():
    """Endpoint de categorias (mantido para compatibilidade)"""
    from app.models.produto import Produto
    from flask import jsonify
    categorias = Produto.listar_categorias()
    return jsonify(categorias)
