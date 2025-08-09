# 🧠 AnkiVirtual - IA Open Source para Geração Local de Questões em Flashcards

Sistema de flashcards inteligente para concursos públicos com geração automática de questões usando IA local (Ollama).

## ✨ Funcionalidades

- 🤖 **Geração Automática de Questões**: IA local gera perguntas e respostas baseadas em temas de concursos
- 📚 **Sistema de Flashcards**: Interface intuitiva para estudo com flashcards
- 🧠 **Revisão Espaçada**: Algoritmo SM-2 para otimizar o aprendizado
- 🎯 **Organização por Temas**: Gerencie seus estudos por áreas de concurso
- 💾 **Armazenamento Local**: Dados salvos em SQLite, sem dependência de serviços externos
- 🔒 **Privacidade Total**: IA executada localmente, seus dados nunca saem do seu computador

## 🛠️ Tecnologias Utilizadas

### Backend
- **FastAPI**: Framework web moderno e rápido
- **SQLAlchemy**: ORM para manipulação do banco de dados
- **SQLite**: Banco de dados local
- **Ollama**: Integração com modelos de IA local

### Frontend
- **React**: Interface de usuário moderna
- **Vite**: Build tool rápido
- **Axios**: Cliente HTTP para comunicação com API

## 📋 Pré-requisitos

- Python 3.8+
- Node.js 16+
- Ollama instalado e configurado

### Instalação do Ollama

1. Instale o Ollama: https://ollama.ai/
2. Baixe um modelo (recomendado: llama2 ou codellama):
   ```bash
   ollama pull llama2
   ```

## 🚀 Instalação e Execução

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/ankivirtual.git
cd ankivirtual
```

### 2. Configure o Backend
```bash
# Instale as dependências Python
pip install -r requirements.txt

# Execute o servidor
python main.py
```

O backend estará rodando em: http://localhost:8000

### 3. Configure o Frontend
```bash
# Entre na pasta do frontend
cd frontend

# Instale as dependências
npm install

# Execute o desenvolvimento
npm run dev
```

O frontend estará rodando em: http://localhost:3000

## 📖 Como Usar

### 1. Primeira Execução
1. Acesse http://localhost:3000
2. Vá para "Gerar IA"
3. Digite um tema de concurso (ex: "Direito Constitucional")
4. Escolha quantas questões gerar
5. Clique em "Gerar Questões"

### 2. Estudando
1. Na página inicial, clique em "Estudar" no tema desejado
2. Leia a pergunta e tente responder mentalmente
3. Clique para ver a resposta
4. Avalie sua performance (0-5)
5. O sistema agendará automaticamente a próxima revisão

### 3. Sistema de Revisão Espaçada
- **0-2**: Questão será revista no mesmo dia
- **3**: Questão será revista em alguns dias
- **4-5**: Questão será revista em intervalos maiores

## 📂 Estrutura do Projeto

```
ankivirtual/
├── main.py              # Servidor FastAPI principal
├── database.py          # Configuração do banco de dados
├── models.py            # Modelos SQLAlchemy
├── schemas.py           # Schemas Pydantic
├── routers/             # Rotas da API
│   ├── flashcards.py    # CRUD de flashcards
│   ├── ai_generator.py  # Geração com IA
│   └── reviews.py       # Sistema de revisão
├── frontend/            # Aplicação React
│   ├── src/
│   │   ├── components/  # Componentes React
│   │   └── services/    # Serviços de API
│   └── package.json
├── requirements.txt     # Dependências Python
└── README.md
```

## 🔧 Configuração da IA

### Modelos Recomendados para Ollama

1. **llama2** (Padrão): Boa qualidade geral
   ```bash
   ollama pull llama2
   ```

2. **codellama** (Alternativo): Melhor para conteúdo técnico
   ```bash
   ollama pull codellama
   ```

3. **mistral** (Leve): Mais rápido, qualidade boa
   ```bash
   ollama pull mistral
   ```

### Personalização de Prompts

Edite o arquivo `routers/ai_generator.py` para personalizar como a IA gera as questões.

## 📊 API Endpoints

### Flashcards
- `GET /api/flashcards/themes/` - Listar temas
- `POST /api/flashcards/themes/` - Criar tema
- `GET /api/flashcards/themes/{id}/flashcards` - Flashcards por tema
- `POST /api/flashcards/` - Criar flashcard

### Geração com IA
- `POST /api/ai/generate` - Gerar questões
- `GET /api/ai/ollama-status` - Status da IA

### Sistema de Revisão
- `POST /api/reviews/` - Registrar revisão
- `GET /api/reviews/due` - Questões para revisar
- `GET /api/reviews/stats/{id}` - Estatísticas

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Roadmap

- [ ] Suporte a imagens nas questões
- [ ] Export/Import de baralhos
- [ ] Estatísticas avançadas
- [ ] Modo offline completo
- [ ] Sincronização entre dispositivos
- [ ] Temas visuais personalizáveis

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🔗 Links Úteis

- [Ollama](https://ollama.ai/) - IA Local
- [FastAPI](https://fastapi.tiangolo.com/) - Framework Backend
- [React](https://reactjs.org/) - Framework Frontend

---

**Desenvolvido com ❤️ para estudantes de concursos públicos**