"""
Configurações do sistema
"""
import os

class Config:
    """Classe de configuração base"""
    # Caminho do banco de dados
    DATABASE_PATH = os.path.join('database', 'estoque.db')
    
    # Configurações do Flask
    SECRET_KEY = 'sua-chave-secreta-aqui-mude-em-producao'
    DEBUG = True
    HOST = '0.0.0.0'
    PORT = 5000
    
    # Configurações de uploads
    UPLOAD_FOLDER = 'uploads'
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max
    
    # Configurações de estoque
    QUANTIDADE_MINIMA_ESTOQUE = 10
    DIAS_ALERTA_VENCIMENTO = 7
