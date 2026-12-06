# 🏗️ Arquitetura do Sistema

## Visão Geral

O Himitsu utiliza uma arquitetura cliente-servidor moderna, separando responsabilidades entre frontend e backend.

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    React + Vite                          │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐    │    │
│  │  │  Pages   │ │Components│ │  Hooks   │ │ Services │    │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘    │    │
│  │                    Tailwind CSS                          │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                         HTTP/REST                                │
└──────────────────────────────┼──────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────┐
│                         BACKEND                                   │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │                  Node.js + Express                        │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │    │
│  │  │  Routes  │ │Controllers│ │Middleware│ │  Models  │     │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘     │    │
│  │           JWT Auth    │    Validation                     │    │
│  └───────────────────────┼──────────────────────────────────┘    │
│                          │                                        │
└──────────────────────────┼───────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                        DATABASE                                   │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │                      MongoDB                              │    │
│  │     ┌─────────┐              ┌─────────────────┐         │    │
│  │     │  Users  │              │ ChemicalAnalysis │         │    │
│  │     └─────────┘              └─────────────────┘         │    │
│  └──────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

## Estrutura de Diretórios

```
himitsu/
├── client/                     # Frontend React
│   ├── src/
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── pages/              # Páginas da aplicação
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # Serviços de API (Axios)
│   │   ├── utils/              # Funções utilitárias
│   │   └── App.jsx             # Componente raiz
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Backend Node.js
│   ├── src/
│   │   ├── config/             # Configurações (DB, env)
│   │   ├── controllers/        # Handlers de requisição
│   │   ├── middleware/         # Middlewares (auth, validation)
│   │   ├── models/             # Schemas Mongoose
│   │   └── routes/             # Definição de rotas
│   ├── index.js                # Entry point
│   ├── .env.example
│   └── package.json
│
├── docs/                       # Documentação
├── package.json                # Scripts raiz
└── README.md
```

## Fluxo de Dados

```
┌──────────┐    ┌──────────┐    ┌──────────────┐    ┌──────────┐
│  Client  │───▶│  Router  │───▶│  Controller  │───▶│  Model   │
│  (React) │    │ (Express)│    │   (Logic)    │    │(Mongoose)│
└──────────┘    └──────────┘    └──────────────┘    └──────────┘
     ▲                                                    │
     │                                                    ▼
     │                                              ┌──────────┐
     │◀────────────────────────────────────────────│ MongoDB  │
     │              JSON Response                  └──────────┘
```

## Componentes Principais

### Frontend

| Componente | Responsabilidade |
|------------|------------------|
| `AuthContext` | Gerenciamento de estado de autenticação |
| `ProtectedRoute` | Proteção de rotas autenticadas |
| `Dashboard` | Visualização de KPIs e estatísticas |
| `AnalysisList` | Listagem e filtro de análises |
| `AnalysisForm` | Criação/edição de análises |
| `api.js` | Configuração do Axios com interceptors |

### Backend

| Componente | Responsabilidade |
|------------|------------------|
| `authController` | Registro, login, perfil |
| `analysisController` | CRUD de análises químicas |
| `authMiddleware` | Verificação de JWT |
| `roleMiddleware` | Controle de acesso por papel |
| `User` | Schema de usuário |
| `ChemicalAnalysis` | Schema de análise química |

## Padrões de Design

- **MVC**: Separação Model-View-Controller
- **Repository Pattern**: Abstração de acesso a dados
- **Middleware Pattern**: Interceptação de requisições
- **Context API**: Gerenciamento de estado global (React)
- **Hooks**: Reutilização de lógica (React)

## Segurança

- **Autenticação**: JWT com expiração configurável
- **Autorização**: RBAC (Role-Based Access Control)
- **Headers**: Helmet para headers de segurança
- **CORS**: Configuração restrita de origens
- **Validação**: express-validator para sanitização

## Escalabilidade Futura

```
                    ┌─────────────┐
                    │ Load Balancer│
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────▼────┐       ┌────▼────┐       ┌────▼────┐
   │ Server 1│       │ Server 2│       │ Server N│
   └────┬────┘       └────┬────┘       └────┬────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                    ┌──────▼──────┐
                    │   MongoDB   │
                    │  (Replica)  │
                    └─────────────┘
```

---

*Veja também: [API](./API.md) | [Setup](./SETUP.md) | [Development](./DEVELOPMENT.md)*
