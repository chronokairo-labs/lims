# 🧪 Módulo de Análises Químicas

## Visão Geral

O módulo de análises químicas é o núcleo do sistema Himitsu, responsável pelo registro, rastreamento e validação de dados laboratoriais.

---

## Parâmetros Monitorados

### Tabela de Parâmetros

| Parâmetro | Unidade | Descrição | Relevância |
|-----------|---------|-----------|------------|
| **pH** | - | Potencial hidrogeniônico | Estabilidade do produto |
| **Pureza** | % | Teor de princípio ativo | Eficácia terapêutica |
| **Concentração** | mg/mL | Quantidade de ativo | Dosagem correta |
| **Viscosidade** | cP | Resistência ao fluxo | Aplicabilidade |
| **Densidade** | g/mL | Massa por volume | Controle de formulação |

### Especificações Típicas

```
Produto: Salonpas Gel
─────────────────────────────────────────
Parâmetro       Especificação    Tolerância
─────────────────────────────────────────
pH              7.0 ± 0.5        6.5 - 7.5
Pureza          ≥ 99.0%          -1.0%
Concentração    10.0 mg/mL       ± 5%
Viscosidade     150 cP           ± 10%
Densidade       1.05 g/mL        ± 2%
─────────────────────────────────────────
```

---

## Ciclo de Vida da Análise

```
┌───────────┐    ┌───────────┐    ┌───────────┐    ┌───────────┐
│  Criação  │───▶│ Pendente  │───▶│ Validação │───▶│ Aprovada  │
│           │    │           │    │           │    │           │
└───────────┘    └───────────┘    └─────┬─────┘    └───────────┘
                                        │
                                        │ Anomalia
                                        ▼
                                  ┌───────────┐
                                  │ Rejeitada │
                                  │           │
                                  └───────────┘
```

### Status Possíveis

| Status | Descrição | Próxima Ação |
|--------|-----------|--------------|
| `pending` | Aguardando análise | Executar detecção de anomalias |
| `in_review` | Em revisão | Supervisor deve avaliar |
| `approved` | Aprovada | Lote liberado |
| `rejected` | Rejeitada | Investigação necessária |
| `anomaly_detected` | Com desvios | Requer investigação |

---

## Estrutura de Dados

### Schema da Análise

```javascript
{
  // Identificação
  batchNumber: "LOTE-2026-001",
  product: "Salonpas Gel",
  
  // Parâmetros medidos
  parameters: {
    ph: 7.2,
    purity: 99.5,
    concentration: 10.2,
    viscosity: 150,
    density: 1.05
  },
  
  // Valores de referência
  standardValues: {
    ph: 7.0,
    purity: 99.5,
    concentration: 10.0,
    viscosity: 150,
    density: 1.05
  },
  
  // Anomalias detectadas
  anomalies: [
    {
      parameter: "ph",
      deviation: 2.86,
      severity: "warning"
    }
  ],
  
  // Metadados
  status: "approved",
  analyst: ObjectId("..."),
  createdAt: "2026-02-15T14:30:00Z",
  updatedAt: "2026-02-15T15:00:00Z"
}
```

---

## Rastreabilidade

### Informações Rastreadas

- **Quem**: Analista responsável
- **Quando**: Data e hora da análise
- **O quê**: Parâmetros e valores
- **Lote**: Identificação única do lote
- **Equipamento**: Instrumento utilizado (futuro)

### Cadeia de Custódia

```
Recebimento → Amostragem → Análise → Validação → Liberação
     │             │          │          │           │
     └─────────────┴──────────┴──────────┴───────────┘
                    Trilha de Auditoria
```

---

## Validação de Dados

### Regras de Validação

| Campo | Regra | Mensagem de Erro |
|-------|-------|------------------|
| batchNumber | Obrigatório, único | "Número de lote já existe" |
| product | Obrigatório | "Produto é obrigatório" |
| parameters.ph | 0 - 14 | "pH deve estar entre 0 e 14" |
| parameters.purity | 0 - 100 | "Pureza deve ser percentual" |
| parameters.concentration | > 0 | "Concentração deve ser positiva" |

### Exemplo de Validação (Backend)

```javascript
const { body, validationResult } = require('express-validator');

const analysisValidation = [
  body('batchNumber')
    .notEmpty()
    .withMessage('Número do lote é obrigatório')
    .isLength({ min: 5 })
    .withMessage('Número do lote inválido'),
  
  body('parameters.ph')
    .isFloat({ min: 0, max: 14 })
    .withMessage('pH deve estar entre 0 e 14'),
  
  body('parameters.purity')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Pureza deve ser percentual válido'),
];
```

---

## Relatórios

### Certificado de Análise

```
╔═══════════════════════════════════════════════════════╗
║         CERTIFICADO DE ANÁLISE                        ║
╠═══════════════════════════════════════════════════════╣
║ Lote: LOTE-2026-001                                   ║
║ Produto: Salonpas Gel 50g                             ║
║ Data: 15/02/2026                                      ║
╠═══════════════════════════════════════════════════════╣
║ PARÂMETRO    │ ESPECIFICAÇÃO │ RESULTADO │ STATUS    ║
╠══════════════╪═══════════════╪═══════════╪═══════════╣
║ pH           │ 7.0 ± 0.5     │ 7.2       │ ✓ Conforme║
║ Pureza       │ ≥ 99.0%       │ 99.5%     │ ✓ Conforme║
║ Concentração │ 10.0 ± 0.5    │ 10.2      │ ✓ Conforme║
║ Viscosidade  │ 150 ± 15      │ 148       │ ✓ Conforme║
║ Densidade    │ 1.05 ± 0.02   │ 1.05      │ ✓ Conforme║
╠═══════════════════════════════════════════════════════╣
║ RESULTADO FINAL: APROVADO                             ║
║ Analista: João Silva                                  ║
║ Aprovado por: Maria Santos                            ║
╚═══════════════════════════════════════════════════════╝
```

---

## Integração com Equipamentos (Futuro)

### Fluxo de Integração

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ Equipamento │───▶│    LIMS     │───▶│   Himitsu   │
│  (pHmetro,  │    │  (Parser)   │    │  (Sistema)  │
│   HPLC...)  │    │             │    │             │
└─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │
       └──────────────────┴──────────────────┘
              Dados em tempo real
```

### Equipamentos Suportados (Roadmap)

- [ ] pHmetros digitais
- [ ] HPLC (Cromatografia)
- [ ] Viscosímetros
- [ ] Densímetros
- [ ] Espectrofotômetros

---

*Veja também: [Detecção de Anomalias](./anomaly-detection.md) | [Estatísticas](./statistics.md)*
