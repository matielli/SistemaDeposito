#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Sistema de Controle de Estoque - Versão Web
Arquivo principal para executar a aplicação
"""

from app import create_app
from config.settings import Config

# Criar aplicação
app = create_app()

if __name__ == '__main__':
    print("\n" + "="*60)
    print("  🚀 SISTEMA DE ESTOQUE WEB INICIADO!")
    print("="*60)
    print(f"  Acesse: http://localhost:{Config.PORT}")
    print("="*60 + "\n")
    
    app.run(
        debug=Config.DEBUG,
        host=Config.HOST,
        port=Config.PORT
    )
