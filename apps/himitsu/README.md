# 🧪 Himitsu - Sistema de Controle de Qualidade Farmacêutica

> Sistema Inteligente para Monitoramento da Qualidade de Insumos e Produtos Farmacêuticos

[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6+-green.svg)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()

---

## 📋 Sobre o Projeto

O **Himitsu** é um sistema LIMS (Laboratory Information Management System) desenvolvido para automatizar e otimizar o controle de qualidade de insumos e produtos farmacêuticos na **Hisamitsu Pharmaceutical of Brazil**.

### Principais Funcionalidades

- ✅ **Gestão de Análises Químicas** - CRUD completo com validação
- ✅ **Detecção de Anomalias** - Identificação automática de desvios
- ✅ **Autenticação Segura** - JWT com controle de papéis (RBAC)
- ✅ **Dashboard Interativo** - Visualização de KPIs em tempo real
- 📋 **Análise Estatística** - SVD, PCA, Teste de Dixon (planejado)
- 📋 **Integração LIMS** - Conexão com equipamentos (planejado)

---

## 🚀 Quick Start

### Pré-requisitos

- Node.js 16+
- MongoDB 6+
- npm ou pnpm

### Instalação

```bash
# Clonar repositório
git clone https://github.com/seu-usuario/himitsu.git
cd himitsu

# Instalar dependências
npm run install-all

# Configurar ambiente
cp server/.env.example server/.env
# Editar server/.env com suas configurações

# Iniciar em modo desenvolvimento
npm run dev
```

### Acesso

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |

---

## 📖 Documentação

| Documento | Descrição |
|-----------|-----------|
| [📁 Índice](./docs/README.md) | Visão geral da documentação |
| [🏗️ Arquitetura](./docs/ARCHITECTURE.md) | Estrutura e design do sistema |
| [🔌 API](./docs/API.md) | Endpoints e exemplos |
| [⚙️ Instalação](./docs/SETUP.md) | Guia detalhado de setup |
| [👨‍💻 Desenvolvimento](./docs/DEVELOPMENT.md) | Guia para desenvolvedores |
| [📖 Manual do Usuário](./docs/USER_GUIDE.md) | Como usar o sistema |

### Documentação Específica

- [Análises Químicas](./docs/features/analysis.md)
- [Análise Estatística](./docs/features/statistics.md)
- [Detecção de Anomalias](./docs/features/anomaly-detection.md)
- [Conformidade ANVISA](./docs/compliance/anvisa.md)
- [Glossário](./docs/reference/glossary.md)

---

## 🛠️ Stack Tecnológico

| Camada | Tecnologia |
|--------|------------|
| **Frontend** | React 18 + Vite + Tailwind CSS |
| **Backend** | Node.js + Express.js |
| **Banco de Dados** | MongoDB + Mongoose |
| **Autenticação** | JWT |
| **Visualização** | Chart.js (planejado) |

---

## 📊 Status do Projeto

| Módulo | Status |
|--------|--------|
| Backend API | ✅ Implementado |
| Frontend React | ✅ Implementado |
| Autenticação JWT | ✅ Implementado |
| CRUD de Análises | ✅ Implementado |
| Detecção de Anomalias | ✅ Básico |
| Análise Estatística | 🔄 Em desenvolvimento |
| Integração LIMS | 📋 Planejado |

---

## 🏢 Informações do Projeto

| | |
|---|---|
| **Desenvolvedor** | Luan Nery |
| **Instituição** | CIESA - Ciência da Computação |
| **Período** | 3º Período |
| **Orientadora** | Janaina de Souza |
| **Cliente** | Hisamitsu Pharmaceutical of Brazil |

---

## 📄 Licença

Este é um software proprietário desenvolvido para a Hisamitsu Pharmaceutical of Brazil.

---

*Última atualização: Fevereiro 2026*

