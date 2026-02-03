#   
# Sistema Inteligente para Monitoramento da Qualidade de Insumos e Produtos Farmacêuticos

**Curso:** Ciência da Computação
**Aluno:** Luan Nery
**Instituição:** CIESA
**Período:** 3
**Orientador:** Janaina de Souza

## Status do Projeto

✅ **Backend Node.js** - Implementado
✅ **Frontend React** - Implementado
❌ **Integração com base de dados** - Pendente
❌ **Módulos de análise avançada** - Pendente

---

## 1. Introdução

A indústria farmacêutica exige elevados padrões de qualidade na produção de medicamentos, uma vez que qualquer desvio na formulação, contaminação ou variação nos princípios ativos pode comprometer a segurança dos pacientes.

A empresa Hisamitsu Pharmaceutical of Brazil, localizada em Manaus (AM), atua na fabricação de medicamentos, como analgésicos tópicos, e depende de processos rigorosos de controle químico e físico-químico.

Nesse contexto, a utilização de sistemas computacionais inteligentes pode contribuir para o monitoramento, análise e prevenção de falhas nos processos produtivos, integrando conceitos da Ciência da Computação com a Química.

Este projeto propõe o desenvolvimento de um sistema informatizado para auxiliar no controle de qualidade de insumos e produtos farmacêuticos, utilizando análise de dados e técnicas computacionais.

---

## 2. Problema

Os processos de controle de qualidade em indústrias farmacêuticas geralmente envolvem:

- Coleta manual de dados laboratoriais;
- Registro descentralizado das análises;
- Dificuldade na visualização de padrões;
- Baixa automação na detecção de desvios.

Esses fatores podem gerar atrasos, retrabalho e riscos à qualidade do produto final.

Assim, surge a necessidade de um sistema que centralize, analise e interprete automaticamente os dados químicos e produtivos.

---

## 3. Justificativa

A escolha deste tema se justifica por:

- Relevância industrial e social;
- Aplicação direta na área farmacêutica;
- Integração entre Ciência da Computação e Química;
- Desenvolvimento de habilidades em sistemas, banco de dados e análise de dados;
- Potencial contribuição para melhoria dos processos produtivos.

Além disso, o projeto possibilita a aplicação prática dos conhecimentos adquiridos durante o curso.

---

## 4. Objetivos

### 4.1 Objetivo Geral

Desenvolver um sistema inteligente para monitoramento e análise da qualidade de insumos e produtos farmacêuticos.

### 4.2 Objetivos Específicos

- Criar um banco de dados para armazenar resultados laboratoriais;
- Desenvolver uma API para inserção e consulta dos dados;
- Implementar módulos de análise estatística e preditiva;
- Criar dashboards interativos;
- Gerar alertas automáticos para desvios;
- Simular dados químicos para testes do sistema.

---

## 5. Fundamentação Teórica

Este projeto baseia-se nos seguintes temas:

### 5.1 Controle de Qualidade Farmacêutico

Inclui análises como:

- pH;
- Pureza;
- Concentração de princípio ativo;
- Cromatografia;
- Espectroscopia;
- Testes de estabilidade.

### 5.2 Sistemas de Informação

Envolve:

- Bancos de dados relacionais;
- APIs REST;
- Arquitetura cliente-servidor;
- Sistemas web.

### 5.3 Análise de Dados e Machine Learning

Utiliza:

- Estatística descritiva;
- Detecção de anomalias;
- Classificação;
- Regressão;
- Séries temporais.

---

## 6. Metodologia

O desenvolvimento do projeto será dividido em etapas:

### 6.1 Levantamento de Requisitos

- Pesquisa bibliográfica;
- Análise de processos industriais;
- Definição dos parâmetros químicos.

### 6.2 Modelagem do Sistema

- Diagrama de banco de dados;
- Arquitetura da aplicação;
- Definição das tecnologias.

### 6.3 Desenvolvimento

- Backend em Node.js/Express;
- Banco de dados MongoDB;
- Frontend em React + Vite;
- Módulos de análise integrados à API;
- Interface responsiva com Tailwind CSS.

### 6.4 Testes

- Testes funcionais;
- Validação dos dados;
- Simulações.

### 6.5 Avaliação

- Análise dos resultados;
- Comparação com métodos tradicionais;
- Verificação da eficiência do sistema.

---

## 7. Tecnologias Utilizadas

| Categoria | Tecnologia |
|-----------|------------|
| Linguagem | JavaScript/Node.js |
| Backend | Express.js |
| Frontend | React + Vite |
| Banco | MongoDB |
| Autenticação | JWT |
| UI/UX | Tailwind CSS |
| Visualização | Chart.js (planejado) |

---

## 8. Cronograma

| Etapa | Mês 1 | Mês 2 | Mês 3 | Mês 4 |
|-------|-------|-------|-------|-------|
| Pesquisa | X | | | |
| Planejamento | X | X | | |
| Desenvolvimento | | X | X | |
| Testes | | | X | |
| Documentação | | | | X |

---

## 9. Resultados Alcançados

✅ **Sistema funcional** - Backend e frontend implementados
✅ **Autenticação segura** - Sistema de login com JWT
✅ **Gestão de análises** - CRUD completo para dados químicos
✅ **Detecção de anomalias** - Algoritmo básico implementado
✅ **Interface intuitiva** - Dashboard e listagem de análises

## 10. Como Executar

### Pré-requisitos
- Node.js 16+
- MongoDB
- npm ou yarn

### Instalação
```bash
# Instalar dependências de todos os módulos
npm run install-all

# Configurar variáveis de ambiente
cp server/.env.example server/.env
# Editar server/.env com suas configurações

# Iniciar servidor de desenvolvimento
npm run dev
```

O sistema estará disponível em:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

---

## 13. Referências

- ANVISA. Boas Práticas de Fabricação.
- SILVA, et al. Controle de Qualidade Farmacêutico.
- PRESSMAN, R. Engenharia de Software.
- Documentações oficiais das tecnologias utilizadas.
- [Claude Code Documentation](https://code.claude.com/docs)
- [Ollama Integration Guide](https://docs.ollama.com/integrations/claude-code)

