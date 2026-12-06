# ⚙️ Guia de Instalação e Configuração

## Pré-requisitos

| Software | Versão Mínima | Download |
|----------|---------------|----------|
| Node.js | 16.x | [nodejs.org](https://nodejs.org/) |
| MongoDB | 6.x | [mongodb.com](https://www.mongodb.com/try/download/community) |
| npm ou yarn | - | Incluído com Node.js |
| Git | - | [git-scm.com](https://git-scm.com/) |

## Instalação Rápida

### 1. Clonar o Repositório

```bash
git clone https://github.com/seu-usuario/himitsu.git
cd himitsu
```

### 2. Instalar Dependências

```bash
# Instalar todas as dependências (raiz, client e server)
npm run install-all
```

Ou manualmente:

```bash
# Raiz
npm install

# Client
cd client && npm install && cd ..

# Server
cd server && npm install && cd ..
```

### 3. Configurar Variáveis de Ambiente

```bash
# Copiar arquivo de exemplo
cp server/.env.example server/.env
```

Edite o arquivo `server/.env`:

```env
# Servidor
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/himitsu-pharma

# JWT
JWT_SECRET=sua_chave_secreta_muito_segura_aqui
JWT_EXPIRES_IN=7d

# Opcional
CORS_ORIGIN=http://localhost:3000
```

### 4. Iniciar MongoDB

**Windows (MongoDB como serviço):**
```powershell
net start MongoDB
```

**Linux/macOS:**
```bash
sudo systemctl start mongod
# ou
mongod --dbpath /path/to/data
```

### 5. Executar o Projeto

```bash
# Desenvolvimento (frontend + backend simultâneos)
npm run dev
```

Acesse:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

---

## Comandos Disponíveis

### Raiz do Projeto

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia frontend e backend em modo desenvolvimento |
| `npm run install-all` | Instala dependências de todos os módulos |
| `npm run build` | Build do frontend para produção |

### Server (`cd server`)

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor com hot reload (nodemon) |
| `npm start` | Servidor em produção |
| `npm test` | Executa testes |

### Client (`cd client`)

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor Vite com hot reload |
| `npm run build` | Build para produção |
| `npm run lint` | Executa ESLint |
| `npm run preview` | Preview do build |

---

## Configuração do MongoDB

### Opção 1: Local

1. Baixe e instale o [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Crie o diretório de dados (Windows):
   ```powershell
   mkdir C:\data\db
   ```
3. Inicie o MongoDB

### Opção 2: MongoDB Atlas (Cloud)

1. Crie uma conta em [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Crie um cluster gratuito
3. Configure o acesso de rede (IP whitelist)
4. Obtenha a connection string
5. Atualize `MONGODB_URI` no `.env`

```env
MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/himitsu-pharma
```

---

## Configuração do IDE

### VS Code - Extensões Recomendadas

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "mongodb.mongodb-vscode",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

### Configurações Sugeridas

`.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "eslint.workingDirectories": ["client", "server"]
}
```

---

## Troubleshooting

### Erro: `ECONNREFUSED 127.0.0.1:27017`

**Causa:** MongoDB não está rodando.

**Solução:**
```bash
# Windows
net start MongoDB

# Linux
sudo systemctl start mongod
```

### Erro: `CORS blocked`

**Causa:** Origem não permitida.

**Solução:** Verifique `CORS_ORIGIN` no `.env` ou configure no `server/src/config`.

### Erro: `JWT_SECRET not defined`

**Causa:** Variáveis de ambiente não carregadas.

**Solução:**
1. Verifique se `.env` existe em `server/`
2. Reinicie o servidor

### Porta já em uso

```bash
# Windows - encontrar processo
netstat -ano | findstr :5000

# Matar processo
taskkill /PID <PID> /F
```

---

## Próximos Passos

1. ✅ Instalação concluída
2. 📖 Leia a [Documentação da API](./API.md)
3. 👨‍💻 Confira o [Guia de Desenvolvimento](./DEVELOPMENT.md)
4. 📚 Explore a [Arquitetura](./ARCHITECTURE.md)

---

*Dúvidas? Abra uma issue no repositório.*
