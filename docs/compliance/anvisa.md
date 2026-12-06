# 🏛️ Conformidade ANVISA

## Visão Geral

O sistema Himitsu foi projetado para atender aos requisitos regulatórios da ANVISA (Agência Nacional de Vigilância Sanitária) aplicáveis ao controle de qualidade farmacêutico.

---

## Regulamentações Aplicáveis

### RDCs Principais

| RDC | Título | Aplicação |
|-----|--------|-----------|
| **RDC 301/2019** | Boas Práticas de Fabricação | Requisitos gerais de qualidade |
| **RDC 658/2022** | Diretrizes BPF | Atualização de requisitos |
| **RDC 319/2019** | SNCM - Rastreabilidade | Serialização de medicamentos |
| **IN 134/2022** | Validação de processos | Validação de sistemas |

---

## Requisitos de Integridade de Dados

### Princípios ALCOA+

O sistema implementa os princípios ALCOA+ para garantir integridade dos dados:

| Princípio | Descrição | Implementação |
|-----------|-----------|---------------|
| **A**tribuível | Quem realizou a ação | Registro de usuário em cada operação |
| **L**egível | Dados permanentemente legíveis | Formato digital padronizado |
| **C**ontemporâneo | Registrado no momento | Timestamp automático |
| **O**riginal | Dados primários preservados | Imutabilidade de registros |
| **A**curado | Dados corretos e precisos | Validação de entrada |
| **C**ompleto | Sem exclusões | Trilha de auditoria completa |
| **C**onsistente | Cronologicamente correto | Sequência de eventos |
| **D**urável | Preservado pelo tempo requerido | Backup e retenção |
| **D**isponível | Acessível quando necessário | Sistema sempre disponível |

---

## Trilha de Auditoria

### Eventos Registrados

```javascript
{
  "eventId": "AUD-2026-00001",
  "timestamp": "2026-02-15T14:30:00.000Z",
  "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "userName": "João Silva",
  "action": "UPDATE",
  "entity": "ChemicalAnalysis",
  "entityId": "65a1b2c3d4e5f6g7h8i9j0k2",
  "changes": {
    "before": { "status": "pending" },
    "after": { "status": "approved" }
  },
  "ipAddress": "192.168.1.100",
  "reason": "Análise conforme especificação"
}
```

### Tipos de Eventos

| Ação | Descrição | Retenção |
|------|-----------|----------|
| CREATE | Criação de registro | 5 anos |
| UPDATE | Alteração de dados | 5 anos |
| DELETE | Exclusão lógica | 5 anos |
| LOGIN | Acesso ao sistema | 1 ano |
| LOGOUT | Saída do sistema | 1 ano |
| APPROVE | Aprovação de análise | 5 anos |
| REJECT | Rejeição de análise | 5 anos |

---

## Controle de Acesso

### Matriz de Permissões

| Funcionalidade | Admin | Supervisor | Analista | Viewer |
|----------------|-------|------------|----------|--------|
| Visualizar análises | ✅ | ✅ | ✅ | ✅ |
| Criar análises | ✅ | ✅ | ✅ | ❌ |
| Editar análises | ✅ | ✅ | ✅ | ❌ |
| Aprovar/Rejeitar | ✅ | ✅ | ❌ | ❌ |
| Deletar análises | ✅ | ❌ | ❌ | ❌ |
| Gerenciar usuários | ✅ | ❌ | ❌ | ❌ |
| Acessar auditoria | ✅ | ✅ | ❌ | ❌ |
| Configurar sistema | ✅ | ❌ | ❌ | ❌ |

### Requisitos de Senha

- Mínimo 8 caracteres
- Ao menos 1 letra maiúscula
- Ao menos 1 letra minúscula
- Ao menos 1 número
- Expiração a cada 90 dias
- Histórico de 5 senhas anteriores

---

## Assinaturas Eletrônicas

### Conformidade com 21 CFR Part 11

O sistema suporta assinaturas eletrônicas equivalentes a assinaturas manuscritas:

```
┌────────────────────────────────────────────────────────┐
│  ASSINATURA ELETRÔNICA                                 │
├────────────────────────────────────────────────────────┤
│  Assinado por: João Silva                              │
│  Email: joao.silva@hisamitsu.com.br                    │
│  Data/Hora: 15/02/2026 14:30:00 -03:00                │
│  Ação: Aprovação de Análise                            │
│  Documento: LOTE-2026-001                              │
│  Hash: SHA-256:a1b2c3d4e5f6...                         │
├────────────────────────────────────────────────────────┤
│  Significado: Eu revisei este documento e             │
│  confirmo que os dados estão corretos e o lote        │
│  pode ser liberado para distribuição.                  │
└────────────────────────────────────────────────────────┘
```

---

## Validação de Sistema Computadorizado

### Ciclo de Vida GAMP 5

```
┌─────────────────────────────────────────────────────────┐
│                    PLANEJAMENTO                         │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │   URS   │─▶│   FRS   │─▶│   DS    │─▶│  Build  │    │
│  │         │  │         │  │         │  │         │    │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │
│       │            │            │            │          │
│       ▼            ▼            ▼            ▼          │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │   PQ    │◀─│   OQ    │◀─│   IQ    │◀─│  Test   │    │
│  │         │  │         │  │         │  │         │    │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘    │
│                    QUALIFICAÇÃO                         │
└─────────────────────────────────────────────────────────┘
```

| Fase | Documento | Descrição |
|------|-----------|-----------|
| URS | User Requirements Spec | Requisitos do usuário |
| FRS | Functional Requirements | Especificação funcional |
| DS | Design Specification | Especificação de design |
| IQ | Installation Qualification | Qualificação de instalação |
| OQ | Operational Qualification | Qualificação operacional |
| PQ | Performance Qualification | Qualificação de desempenho |

---

## Checklist de Conformidade

### Documentação Obrigatória

- [ ] Procedimento Operacional Padrão (POP)
- [ ] Manual do Usuário
- [ ] Plano de Validação
- [ ] Protocolos IQ/OQ/PQ
- [ ] Relatórios de Validação
- [ ] Análise de Riscos (FMEA)
- [ ] Plano de Continuidade de Negócios
- [ ] Política de Backup e Recuperação

### Controles Técnicos

- [ ] Autenticação de usuários
- [ ] Controle de acesso baseado em papéis
- [ ] Trilha de auditoria completa
- [ ] Backup automático diário
- [ ] Criptografia de dados sensíveis
- [ ] Logs de segurança
- [ ] Ambiente separado (produção/teste)

---

## Penalidades e Riscos

### Não Conformidades Críticas

| Não Conformidade | Consequência |
|------------------|--------------|
| Falta de trilha de auditoria | Advertência + prazo para adequação |
| Dados não rastreáveis | Interdição de lotes |
| Ausência de validação | Suspensão de atividades |
| Acesso não controlado | Multa + interdição |

---

## Referências

- [ANVISA - Boas Práticas de Fabricação](https://www.gov.br/anvisa/pt-br)
- [RDC 301/2019 - Texto completo](https://www.in.gov.br/web/dou/-/resolucao-rdc-n-301-de-21-de-agosto-de-2019)
- [GAMP 5 - Good Automated Manufacturing Practice](https://ispe.org/initiatives/gamp)
- [21 CFR Part 11 - FDA](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/part-11-electronic-records-electronic-signatures-scope-and-application)

---

*Veja também: [Controle de Qualidade](./quality.md) | [Segurança](../technical/security.md)*
