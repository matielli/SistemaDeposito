"""
Inicialização da aplicação Flask
"""
from flask import Flask
from config.settings import Config
from app.utils.database import init_database

def create_app():
    """Factory function para criar a aplicação Flask"""
    app = Flask(__name__)
    
    # Carregar configurações
    app.config.from_object(Config)
    
    # Inicializar banco de dados
    with app.app_context():
        init_database()
    
    # Registrar blueprints
    from app.routes import main_bp, produtos_bp, clientes_bp, vendas_bp, relatorios_bp
    
    app.register_blueprint(main_bp)
    app.register_blueprint(produtos_bp)
    app.register_blueprint(clientes_bp)
    app.register_blueprint(vendas_bp)
    app.register_blueprint(relatorios_bp)
    
    return app
