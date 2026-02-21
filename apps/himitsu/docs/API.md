# 🔌 Documentação da API

## Base URL

```
http://localhost:5000/api
```

## Autenticação

A API utiliza JWT (JSON Web Token) para autenticação. Inclua o token no header:

```http
Authorization: Bearer <seu_token>
```

---

## Endpoints

### 🔐 Autenticação (`/api/auth`)

#### Registrar Usuário
```http
POST /api/auth/register
```

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@exemplo.com",
  "password": "senha123",
  "role": "analyst"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "role": "analyst"
  }
}
```

---

#### Login
```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "joao@exemplo.com",
  "password": "senha123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "João Silva",
    "email": "joao@exemplo.com",
    "role": "analyst"
  }
}
```

---

#### Obter Perfil
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": "65a1b2c3d4e5f6g7h8i9j0k1",
  "name": "João Silva",
  "email": "joao@exemplo.com",
  "role": "analyst",
  "createdAt": "2026-02-01T10:00:00.000Z"
}
```

---

### 🧪 Análises Químicas (`/api/analysis`)

#### Listar Análises
```http
GET /api/analysis
Authorization: Bearer <token>
```

**Query Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `page` | number | Página (default: 1) |
| `limit` | number | Itens por página (default: 10) |
| `status` | string | Filtrar por status |
| `product` | string | Filtrar por produto |
| `startDate` | date | Data inicial |
| `endDate` | date | Data final |

**Response (200):**
```json
{
  "analyses": [
    {
      "id": "65a1b2c3d4e5f6g7h8i9j0k2",
      "batchNumber": "LOTE-2026-001",
      "product": "Salonpas",
      "parameters": {
        "ph": 7.2,
        "purity": 99.5,
        "concentration": 10.2,
        "viscosity": 150,
        "density": 1.05
      },
      "status": "approved",
      "createdAt": "2026-02-15T14:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 48
  }
}
```

---

#### Criar Análise
```http
POST /api/analysis
Authorization: Bearer <token>
Content-Type: application/json
```

**Permissões:** `admin`, `analyst`

**Body:**
```json
{
  "batchNumber": "LOTE-2026-002",
  "product": "Salonpas Gel",
  "parameters": {
    "ph": 7.0,
    "purity": 99.8,
    "concentration": 10.5,
    "viscosity": 145,
    "density": 1.04
  },
  "standardValues": {
    "ph": 7.0,
    "purity": 99.5,
    "concentration": 10.0,
    "viscosity": 150,
    "density": 1.05
  }
}
```

**Response (201):**
```json
{
  "message": "Análise criada com sucesso",
  "analysis": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k3",
    "batchNumber": "LOTE-2026-002",
    "status": "pending",
    "createdAt": "2026-02-21T10:00:00.000Z"
  }
}
```

---

#### Obter Análise por ID
```http
GET /api/analysis/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": "65a1b2c3d4e5f6g7h8i9j0k2",
  "batchNumber": "LOTE-2026-001",
  "product": "Salonpas",
  "parameters": {
    "ph": 7.2,
    "purity": 99.5,
    "concentration": 10.2,
    "viscosity": 150,
    "density": 1.05
  },
  "standardValues": {
    "ph": 7.0,
    "purity": 99.5,
    "concentration": 10.0,
    "viscosity": 150,
    "density": 1.05
  },
  "anomalies": [],
  "status": "approved",
  "analyst": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "name": "João Silva"
  },
  "createdAt": "2026-02-15T14:30:00.000Z",
  "updatedAt": "2026-02-15T15:00:00.000Z"
}
```

---

#### Atualizar Análise
```http
PUT /api/analysis/:id
Authorization: Bearer <token>
Content-Type: application/json
```

**Permissões:** `admin`, `analyst`

**Body:**
```json
{
  "status": "approved",
  "parameters": {
    "ph": 7.1
  }
}
```

**Response (200):**
```json
{
  "message": "Análise atualizada com sucesso",
  "analysis": { ... }
}
```

---

#### Detectar Anomalias
```http
POST /api/analysis/:id/detect-anomalies
Authorization: Bearer <token>
```

**Permissões:** `admin`, `analyst`

**Response (200):**
```json
{
  "anomalies": [
    {
      "parameter": "ph",
      "value": 7.8,
      "standardValue": 7.0,
      "deviation": 11.43,
      "severity": "warning"
    }
  ],
  "analysisStatus": "anomaly_detected"
}
```

---

#### Estatísticas do Dashboard
```http
GET /api/analysis/statistics
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "totalAnalyses": 150,
  "pendingAnalyses": 12,
  "approvedAnalyses": 130,
  "rejectedAnalyses": 8,
  "anomaliesDetected": 15,
  "recentAnalyses": [ ... ]
}
```

---

## Códigos de Status

| Código | Descrição |
|--------|-----------|
| 200 | Sucesso |
| 201 | Criado com sucesso |
| 400 | Requisição inválida |
| 401 | Não autorizado |
| 403 | Acesso negado |
| 404 | Não encontrado |
| 500 | Erro interno do servidor |

## Papéis de Usuário

| Papel | Permissões |
|-------|------------|
| `admin` | Acesso total ao sistema |
| `analyst` | Criar, editar análises e detectar anomalias |
| `viewer` | Apenas visualização |

---

*Veja também: [Arquitetura](./ARCHITECTURE.md) | [Setup](./SETUP.md)*
