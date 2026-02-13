# 📦 Sistema de Controle de Estoque - Versão Estruturada

Sistema completo de gestão de estoque com arquitetura organizada e modular.

## 📂 Estrutura do Projeto

```
sistema_estoque_estruturado/
│
├── run.py                          # Arquivo principal para executar
├── requirements.txt                # Dependências Python
├── README.md                       # Este arquivo
│
├── config/                         # Configurações
│   ├── __init__.py
│   └── settings.py                # Configurações do sistema
│
├── app/                            # Aplicação principal
│   ├── __init__.py                # Inicialização do Flask
│   │
│   ├── models/                    # Modelos de dados
│   │   ├── __init__.py
│   │   ├── produto.py            # Model Produto
│   │   ├── cliente.py            # Model Cliente
│   │   └── venda.py              # Model Venda
│   │
│   ├── routes/                    # Rotas/Controllers
│   │   ├── __init__.py
│   │   ├── main.py               # Rota principal
│   │   ├── produtos.py           # Rotas de produtos
│   │   ├── clientes.py           # Rotas de clientes
│   │   ├── vendas.py             # Rotas de vendas
│   │   └── relatorios.py         # Rotas de relatórios
│   │
│   └── utils/                     # Utilitários
│       ├── __init__.py
│       └── database.py           # Conexão com banco
│
├── database/                       # Banco de dados
│   └── estoque.db                # SQLite (criado automaticamente)
│
├── static/                         # Arquivos estáticos
│   ├── css/                       # Estilos CSS
│   └── js/                        # JavaScript
│
└── templates/                      # Templates HTML
    └── index.html                 # Página principal
```

## 🎯 Arquitetura

### **MVC (Model-View-Controller)**

- **Models** (`app/models/`): Lógica de negócios e acesso a dados
- **Views** (`templates/`): Interface HTML
- **Controllers** (`app/routes/`): Rotas e lógica de requisições

### **Blueprints Flask**

Cada módulo é um Blueprint separado:
- `main_bp`: Rotas principais
- `produtos_bp`: Gerenciamento de produtos
- `clientes_bp`: Gerenciamento de clientes  
- `vendas_bp`: Gerenciamento de vendas
- `relatorios_bp`: Relatórios e estatísticas

## 🚀 Como Executar

### 1. Instalar Dependências
```bash
pip install -r requirements.txt
```

### 2. Executar o Sistema
```bash
python run.py
```

### 3. Acessar
```
http://localhost:5000
```

## 📝 Estrutura de Pastas Explicada

### **config/**
Todas as configurações do sistema centralizadas em um lugar:
- Porta do servidor
- Caminho do banco de dados
- Configurações de estoque (quantidade mínima, dias de alerta)

### **app/models/**
Classes que representam as entidades do sistema:
- **Produto**: Gerenciamento de produtos
- **Cliente**: Gerenciamento de clientes
- **Venda**: Gerenciamento de vendas

Cada model tem métodos para:
- `listar_todos()`: Listar registros
- `buscar_por_id()`: Buscar um registro
- `adicionar()`: Criar novo registro
- `atualizar()`: Atualizar registro
- `deletar()`: Remover registro

### **app/routes/**
Define as rotas da API REST:

**Produtos:**
- `GET /produtos` - Listar
- `GET /produto/<id>` - Buscar
- `POST /produto/adicionar` - Adicionar
- `PUT /produto/atualizar/<id>` - Atualizar
- `DELETE /produto/deletar/<id>` - Deletar

**Clientes:**
- `GET /clientes` - Listar
- `POST /cliente/adicionar` - Adicionar
- etc...

**Vendas:**
- `GET /vendas` - Listar
- `POST /venda/adicionar` - Adicionar
- `GET /vendas/relatorio` - Relatório

**Relatórios:**
- `GET /relatorios/validades` - Produtos vencidos
- `GET /relatorios/financeiro` - Relatório financeiro
- `GET /relatorios/compras-por-cliente` - Compras por cliente

### **app/utils/**
Funções utilitárias compartilhadas:
- `database.py`: Conexão e inicialização do banco

## 💡 Vantagens da Estrutura

✅ **Organização**: Cada coisa no seu lugar
✅ **Manutenibilidade**: Fácil encontrar e modificar código
✅ **Escalabilidade**: Fácil adicionar novos módulos
✅ **Reutilização**: Models podem ser usados em diferentes rotas
✅ **Testabilidade**: Cada componente pode ser testado isoladamente
✅ **Profissional**: Segue padrões da indústria

## 🔧 Personalização

### Alterar Porta
Edite `config/settings.py`:
```python
PORT = 8080  # Sua porta
```

### Adicionar Novo Model
1. Crie arquivo em `app/models/novo_model.py`
2. Crie rotas em `app/routes/novo_routes.py`
3. Registre blueprint em `app/__init__.py`

### Adicionar Validações
Edite os models em `app/models/`

## 📊 Fluxo de Dados

```
Usuário → Navegador
    ↓
Templates (HTML/JS)
    ↓
Routes (Blueprints)
    ↓
Models (Lógica de Negócio)
    ↓
Database (SQLite)
```

## 🎓 Conceitos Aplicados

- **Factory Pattern**: `create_app()` em `app/__init__.py`
- **Blueprint Pattern**: Modularização de rotas
- **MVC Architecture**: Separação de responsabilidades
- **Single Responsibility**: Cada classe tem uma responsabilidade
- **DRY**: Código reutilizável nos models

## 📚 Próximos Passos

- [ ] Adicionar testes unitários em `tests/`
- [ ] Implementar autenticação
- [ ] Criar API documentation (Swagger)
- [ ] Adicionar logging
- [ ] Cache com Redis
- [ ] Deploy com Docker

---

**Desenvolvido com arquitetura profissional e boas práticas de Python/Flask! 🚀**
