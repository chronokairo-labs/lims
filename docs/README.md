# 📚 Documentação do Projeto Himitsu

> Sistema Inteligente para Monitoramento da Qualidade de Insumos e Produtos Farmacêuticos

## 📁 Estrutura da Documentação

```
docs/
├── README.md                    # Este arquivo (índice)
├── ARCHITECTURE.md              # Arquitetura do sistema
├── API.md                       # Documentação da API REST
├── SETUP.md                     # Guia de instalação e configuração
├── USER_GUIDE.md                # Manual do usuário
├── DEVELOPMENT.md               # Guia para desenvolvedores
│
├── features/                    # Documentação de funcionalidades
│   ├── analysis.md              # Módulo de análises químicas
│   ├── statistics.md            # Análise estatística (SVD, PCA, Dixon)
│   └── anomaly-detection.md     # Detecção de anomalias
│
├── technical/                   # Documentação técnica
│   ├── database.md              # Modelo de dados
│   ├── security.md              # Segurança e autenticação
│   └── integration.md           # Integrações (LIMS, MES, IoT)
│
├── compliance/                  # Conformidade regulatória
│   ├── anvisa.md                # Requisitos ANVISA
│   └── quality.md               # Controle de qualidade
│
└── reference/                   # Material de referência
    ├── glossary.md              # Glossário de termos
    └── bibliography.md          # Referências bibliográficas
```

## 🔗 Links Rápidos

| Documento | Descrição |
|-----------|-----------|
| [Arquitetura](./ARCHITECTURE.md) | Visão geral da arquitetura do sistema |
| [API](./API.md) | Endpoints e exemplos de uso |
| [Instalação](./SETUP.md) | Como instalar e configurar |
| [Manual do Usuário](./USER_GUIDE.md) | Guia de uso do sistema |
| [Desenvolvimento](./DEVELOPMENT.md) | Guia para desenvolvedores |

## 📋 Visão Geral do Projeto

### Objetivo
Desenvolver um sistema inteligente para centralizar, analisar e interpretar dados de controle de qualidade da indústria farmacêutica, substituindo processos manuais e planilhas por uma solução automatizada.

### Público-Alvo
- **Analistas de Laboratório**: Entrada e validação de análises químicas
- **Supervisores de Qualidade**: Aprovação e monitoramento de KPIs
- **Gestores**: Dashboards e relatórios gerenciais

### Stack Tecnológico

| Camada | Tecnologia |
|--------|------------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Banco de Dados | MongoDB |
| Autenticação | JWT |
| Visualização | Chart.js (planejado) |

## 🚀 Status do Projeto

| Módulo | Status |
|--------|--------|
| Backend Node.js | ✅ Implementado |
| Frontend React | ✅ Implementado |
| Autenticação JWT | ✅ Implementado |
| CRUD de Análises | ✅ Implementado |
| Detecção de Anomalias | ✅ Básico implementado |
| Integração com BD | ⏳ Em desenvolvimento |
| Análise Estatística Avançada | 📋 Planejado |
| Dashboards Interativos | 📋 Planejado |

## 📞 Contato

- **Desenvolvedor**: Luan Nery
- **Instituição**: CIESA - Ciência da Computação (3º Período)
- **Orientadora**: Janaina de Souza

---

*Última atualização: Fevereiro 2026*
