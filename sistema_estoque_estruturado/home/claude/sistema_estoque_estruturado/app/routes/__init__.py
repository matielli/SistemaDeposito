"""
Módulo de rotas
"""
from .main import main_bp
from .produtos import produtos_bp
from .clientes import clientes_bp
from .vendas import vendas_bp
from .relatorios import relatorios_bp

__all__ = ['main_bp', 'produtos_bp', 'clientes_bp', 'vendas_bp', 'relatorios_bp']
