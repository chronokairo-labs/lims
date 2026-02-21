# 👨‍💻 Guia para Desenvolvedores

## Padrões de Código

### Convenções de Nomenclatura

| Tipo | Convenção | Exemplo |
|------|-----------|---------|
| Variáveis | camelCase | `analysisResult` |
| Constantes | UPPER_SNAKE_CASE | `MAX_RETRY_ATTEMPTS` |
| Funções | camelCase | `calculateDeviation()` |
| Classes | PascalCase | `ChemicalAnalysis` |
| Componentes React | PascalCase | `AnalysisForm.jsx` |
| Arquivos | kebab-case | `analysis-controller.js` |
| Rotas API | kebab-case | `/api/chemical-analysis` |

### Estrutura de Commits

Seguimos o padrão [Conventional Commits](https://www.conventionalcommits.org/):

```
<tipo>(<escopo>): <descrição>

[corpo opcional]

[rodapé opcional]
```

**Tipos:**
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Documentação
- `style`: Formatação (sem mudança de código)
- `refactor`: Refatoração
- `test`: Testes
- `chore`: Manutenção

**Exemplos:**
```bash
git commit -m "feat(analysis): adicionar detecção de anomalias"
git commit -m "fix(auth): corrigir validação de token expirado"
git commit -m "docs: atualizar README com instruções de instalação"
```

---

## Estrutura do Backend

### Criando um Novo Controller

```javascript
// server/src/controllers/newController.js

const Model = require('../models/Model');

// Listar todos
exports.getAll = async (req, res) => {
  try {
    const items = await Model.find();
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Criar novo
exports.create = async (req, res) => {
  try {
    const item = new Model(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
```

### Criando um Novo Model

```javascript
// server/src/models/NewModel.js

const mongoose = require('mongoose');

const newSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true
  },
  value: {
    type: Number,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('NewModel', newSchema);
```

### Criando Novas Rotas

```javascript
// server/src/routes/newRoutes.js

const express = require('express');
const router = express.Router();
const controller = require('../controllers/newController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, controller.getAll);
router.post('/', protect, authorize('admin', 'analyst'), controller.create);
router.get('/:id', protect, controller.getById);
router.put('/:id', protect, authorize('admin'), controller.update);
router.delete('/:id', protect, authorize('admin'), controller.delete);

module.exports = router;
```

---

## Estrutura do Frontend

### Criando um Novo Componente

```jsx
// client/src/components/NewComponent.jsx

import React, { useState, useEffect } from 'react';

const NewComponent = ({ title, onAction }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar dados
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // API call
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold">{title}</h2>
      {/* Conteúdo */}
    </div>
  );
};

export default NewComponent;
```

### Criando um Custom Hook

```jsx
// client/src/hooks/useAnalysis.js

import { useState, useEffect } from 'react';
import api from '../services/api';

export const useAnalysis = (id) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await api.get(`/analysis/${id}`);
        setAnalysis(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchAnalysis();
  }, [id]);

  return { analysis, loading, error };
};
```

### Criando um Service

```javascript
// client/src/services/analysisService.js

import api from './api';

export const analysisService = {
  getAll: (params) => api.get('/analysis', { params }),
  getById: (id) => api.get(`/analysis/${id}`),
  create: (data) => api.post('/analysis', data),
  update: (id, data) => api.put(`/analysis/${id}`, data),
  delete: (id) => api.delete(`/analysis/${id}`),
  detectAnomalies: (id) => api.post(`/analysis/${id}/detect-anomalies`),
};
```

---

## Testes

### Backend (Jest)

```javascript
// server/src/__tests__/analysis.test.js

const request = require('supertest');
const app = require('../app');

describe('Analysis API', () => {
  let token;

  beforeAll(async () => {
    // Login para obter token
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@test.com', password: 'test123' });
    token = res.body.token;
  });

  test('GET /api/analysis - deve retornar lista', async () => {
    const res = await request(app)
      .get('/api/analysis')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.analyses)).toBe(true);
  });
});
```

### Executar Testes

```bash
# Backend
cd server
npm test

# Com coverage
npm test -- --coverage
```

---

## Debugging

### VS Code Launch Config

`.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Server",
      "program": "${workspaceFolder}/server/index.js",
      "envFile": "${workspaceFolder}/server/.env"
    },
    {
      "type": "chrome",
      "request": "launch",
      "name": "Debug Client",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}/client/src"
    }
  ]
}
```

### Logs

```javascript
// Usar para debugging
console.log('[DEBUG]', variavel);

// Em produção, usar biblioteca de logging
const logger = require('./utils/logger');
logger.info('Mensagem informativa');
logger.error('Erro:', error);
```

---

## Checklist de PR

Antes de abrir um Pull Request:

- [ ] Código segue os padrões de nomenclatura
- [ ] Commit messages seguem Conventional Commits
- [ ] Testes passando (`npm test`)
- [ ] Lint passando (`npm run lint`)
- [ ] Documentação atualizada (se necessário)
- [ ] Sem console.log de debug
- [ ] Variáveis de ambiente não expostas

---

## Recursos

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [MongoDB Manual](https://www.mongodb.com/docs/manual/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [JWT.io](https://jwt.io/)

---

*Veja também: [Arquitetura](./ARCHITECTURE.md) | [API](./API.md)*
