# 🧪 Himitsu - Sistema de Análise de Amostragem Química

> Sistema para análise estatística de dados de amostragem química, oferecendo ferramentas para processamento, validação e interpretação de resultados analíticos laboratoriais.

[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://react.dev/)
[![R](https://img.shields.io/badge/R-4.0+-276DC3.svg)](https://www.r-project.org/)
[![Plumber](https://img.shields.io/badge/Plumber-API-green.svg)](https://www.rplumber.io/)

---

## 📋 Funcionalidades MVP

### 1. Amostragem Simples
- Importação de dados de múltiplas fontes (CSV, Excel)
- Entrada manual de amostras
- Rastreabilidade completa

### 2. Teste de Dixon
- Identificação de outliers em conjuntos de dados
- Níveis de confiança: 90%, 95% e 99%
- Relatório de valores discrepantes

### 3. Estatística Descritiva
- Tendência central (média, mediana, moda)
- Dispersão (desvio padrão, CV%, IQR)
- Distribuição (assimetria, curtose, quartis)

### 4. SVD - Concentração
- Decomposição em Valores Singulares
- Redução de dimensionalidade
- Identificação de padrões

### 5. SVD - Pureza
- Análise de perfis de impurezas
- Detecção de amostras anômalas
- Ranking de impurezas

### 6. PCA
- Análise de Componentes Principais
- Visualização de variância explicada
- Scores e loadings

### 7. Relatórios
- Geração de relatórios completos
- Exportação em JSON

---

## 🚀 Quick Start

### Pré-requisitos

- **Node.js 18+** (Frontend)
- **R 4.0+** (Backend)
- Pacotes R: plumber, jsonlite, dplyr, tidyr, readr, readxl, ggplot2

### Instalação

```bash
# Clonar repositório
git clone https://github.com/seu-usuario/himitsu.git
cd himitsu

# Instalar dependências do frontend
cd client
npm install

# Instalar pacotes R (execute no console R)
# install.packages(c("plumber", "jsonlite", "dplyr", "tidyr", "readr", "readxl", "ggplot2"))
```

### Execução

**Terminal 1 - Backend R:**
```bash
cd server/R
Rscript run_server.R
```

**Terminal 2 - Frontend React:**
```bash
cd client
npm run dev
```

### Acesso

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Swagger (API docs) | http://localhost:5000/__docs__/ |

---

## 🏗️ Arquitetura

```
┌─────────────────────────────────────┐
│         Frontend (React)            │
│  - Interface do usuário             │
│  - Visualizações interativas        │
│  - Upload de arquivos               │
└──────────────┬──────────────────────┘
               │ HTTP/REST API
               ↓
┌─────────────────────────────────────┐
│      API Server (Plumber/R)         │
│  - Endpoints REST                   │
│  - Validação de dados               │
│  - Orquestração de análises         │
└──────────────┬──────────────────────┘
               │ Chamadas de função
               ↓
┌─────────────────────────────────────┐
│    Engine de Análise (R)            │
│  - Teste de Dixon                   │
│  - Estatística descritiva           │
│  - SVD para concentração/pureza     │
│  - PCA                              │
└─────────────────────────────────────┘
```

---

## 📁 Estrutura do Projeto

```
himitsu/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── pages/          # Páginas da aplicação
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Samples.jsx
│   │   │   ├── Dixon.jsx
│   │   │   ├── Descriptive.jsx
│   │   │   ├── SvdConcentration.jsx
│   │   │   ├── SvdPurity.jsx
│   │   │   ├── PCA.jsx
│   │   │   └── Reports.jsx
│   │   └── services/       # Comunicação com API
│   └── package.json
├── server/                 # Backend R
│   └── R/
│       ├── plumber_api.R   # Definição dos endpoints
│       ├── analysis_functions.R  # Funções de análise
│       └── run_server.R    # Script de inicialização
└── README.md
```

---

## 🔌 API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /health | Health check |
| POST | /api/data/upload | Upload de arquivo CSV/Excel |
| POST | /api/data/parse | Parse de dados JSON |
| POST | /api/analysis/dixon | Teste de Dixon |
| POST | /api/analysis/descriptive | Estatística descritiva |
| POST | /api/analysis/svd/concentration | SVD para concentração |
| POST | /api/analysis/svd/purity | SVD para pureza |
| POST | /api/analysis/pca | Análise PCA |
| POST | /api/report/generate | Gerar relatório |

---

## 🛠️ Stack Tecnológico

| Camada | Tecnologia |
|--------|------------|
| **Frontend** | React 18 + Vite + Tailwind CSS |
| **Backend** | R 4.0+ + Plumber |
| **Visualização** | Chart.js |
| **HTTP Client** | Axios |

---

## 📊 Fluxo de Trabalho

```
1. Importação de Dados (Amostragem)
   ↓
2. Teste de Dixon (limpeza de outliers)
   ↓
3. Estatística Descritiva (análise exploratória)
   ↓
4. Escolha do método multivariado:
   ├→ SVD Concentração (padrões de concentração)
   ├→ SVD Pureza (padrões de impurezas)
   └→ PCA (visualização e agrupamento)
   ↓
5. Geração de Relatório
```

---

## 📄 Licença

Este é um software para análise química quantitativa e controle de qualidade.

---

## 📚 Referências

- Dixon, W.J. (1953). "Processing Data for Outliers"
- Jolliffe, I.T. (2002). "Principal Component Analysis"
- ISO 5725: Accuracy of measurement methods
- ICH Q2(R1): Validation of Analytical Procedures

---

*MVP v1.0.0 - Fevereiro 2026*

