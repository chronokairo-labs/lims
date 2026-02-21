# 🔍 Detecção de Anomalias

## Visão Geral

O módulo de detecção de anomalias identifica automaticamente desvios nos parâmetros de análises químicas, alertando sobre possíveis problemas de qualidade.

---

## Metodologia

### Cálculo de Desvio

O sistema calcula o desvio percentual entre valores medidos e de referência:

```
Desvio (%) = |Valor_Medido - Valor_Padrão| / Valor_Padrão × 100
```

### Classificação de Severidade

| Desvio | Severidade | Cor | Ação Requerida |
|--------|------------|-----|----------------|
| 0 - 5% | Normal | 🟢 Verde | Nenhuma |
| 5 - 10% | Warning | 🟡 Amarelo | Revisão |
| > 10% | Critical | 🔴 Vermelho | Investigação |

---

## Algoritmo de Detecção

### Pseudocódigo

```
PARA cada parâmetro em análise:
    SE valor_medido E valor_padrão existem:
        desvio = calcular_desvio(valor_medido, valor_padrão)
        
        SE desvio > LIMITE_CRITICO:
            anomalia.severidade = "critical"
        SENÃO SE desvio > LIMITE_WARNING:
            anomalia.severidade = "warning"
        SENÃO:
            CONTINUE
        
        ADICIONAR anomalia à lista
    FIM SE
FIM PARA

RETORNAR lista_anomalias
```

### Implementação (JavaScript)

```javascript
const detectAnomalies = (parameters, standardValues) => {
  const THRESHOLD_WARNING = 5;  // 5%
  const THRESHOLD_CRITICAL = 10; // 10%
  
  const anomalies = [];
  
  for (const [param, value] of Object.entries(parameters)) {
    const standard = standardValues[param];
    
    if (value !== undefined && standard !== undefined) {
      const deviation = Math.abs((value - standard) / standard) * 100;
      
      if (deviation > THRESHOLD_WARNING) {
        anomalies.push({
          parameter: param,
          value: value,
          standardValue: standard,
          deviation: deviation.toFixed(2),
          severity: deviation > THRESHOLD_CRITICAL ? 'critical' : 'warning'
        });
      }
    }
  }
  
  return anomalies;
};
```

---

## Exemplo Prático

### Dados de Entrada

```json
{
  "parameters": {
    "ph": 7.8,
    "purity": 99.2,
    "concentration": 9.5,
    "viscosity": 165,
    "density": 1.07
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

### Análise

| Parâmetro | Medido | Padrão | Desvio | Severidade |
|-----------|--------|--------|--------|------------|
| pH | 7.8 | 7.0 | 11.43% | 🔴 Critical |
| Pureza | 99.2% | 99.5% | 0.30% | ✅ Normal |
| Concentração | 9.5 | 10.0 | 5.00% | 🟡 Warning |
| Viscosidade | 165 | 150 | 10.00% | 🔴 Critical |
| Densidade | 1.07 | 1.05 | 1.90% | ✅ Normal |

### Saída

```json
{
  "anomalies": [
    {
      "parameter": "ph",
      "value": 7.8,
      "standardValue": 7.0,
      "deviation": "11.43",
      "severity": "critical"
    },
    {
      "parameter": "concentration",
      "value": 9.5,
      "standardValue": 10.0,
      "deviation": "5.00",
      "severity": "warning"
    },
    {
      "parameter": "viscosity",
      "value": 165,
      "standardValue": 150,
      "deviation": "10.00",
      "severity": "critical"
    }
  ],
  "status": "anomaly_detected",
  "totalAnomalies": 3,
  "criticalCount": 2,
  "warningCount": 1
}
```

---

## Tipos de Anomalias

### 1. Desvio de Especificação (OOS)

**Out of Specification** - Resultado fora dos limites de especificação.

- Requer investigação formal
- Pode resultar em rejeição do lote
- Documentação obrigatória (CAPA)

### 2. Desvio de Tendência (OOT)

**Out of Trend** - Resultado dentro da especificação, mas fora do padrão histórico.

- Indica possível problema emergente
- Requer monitoramento
- Ação preventiva recomendada

### 3. Outlier Estatístico

Valor discrepante identificado por testes estatísticos (Dixon, Grubbs).

- Pode indicar erro de medição
- Requer verificação do processo
- Possível exclusão justificada

---

## Visualização

### Dashboard de Anomalias

```
┌─────────────────────────────────────────────────────┐
│  ANOMALIAS DETECTADAS - Lote: LOTE-2026-001         │
├─────────────────────────────────────────────────────┤
│                                                     │
│  🔴 pH: 7.8 (Padrão: 7.0)                          │
│     Desvio: 11.43% - CRÍTICO                        │
│     ├── Verificar calibração do pHmetro            │
│     └── Refazer análise em triplicata              │
│                                                     │
│  🔴 Viscosidade: 165 cP (Padrão: 150 cP)           │
│     Desvio: 10.00% - CRÍTICO                        │
│     └── Verificar temperatura de análise            │
│                                                     │
│  🟡 Concentração: 9.5 mg/mL (Padrão: 10.0 mg/mL)   │
│     Desvio: 5.00% - WARNING                         │
│     └── Monitorar próximas análises                 │
│                                                     │
├─────────────────────────────────────────────────────┤
│  AÇÃO RECOMENDADA: Investigação OOS                 │
│  Status: Aguardando revisão do Supervisor           │
└─────────────────────────────────────────────────────┘
```

---

## Configuração de Limites

### Por Parâmetro

Limites podem ser customizados por parâmetro:

```javascript
const LIMITS = {
  ph: { warning: 3, critical: 7 },      // pH mais sensível
  purity: { warning: 0.5, critical: 1 }, // Pureza crítica
  concentration: { warning: 5, critical: 10 },
  viscosity: { warning: 10, critical: 15 },
  density: { warning: 2, critical: 5 }
};
```

### Por Produto

Diferentes produtos podem ter diferentes tolerâncias.

---

## Roadmap

### Melhorias Planejadas

- [ ] **Machine Learning**: Detecção preditiva de anomalias
- [ ] **Séries Temporais**: Análise de tendências históricas
- [ ] **Correlação**: Identificar parâmetros correlacionados
- [ ] **Alertas Automáticos**: Notificações em tempo real
- [ ] **Integração CAPA**: Fluxo automático de investigação

---

*Veja também: [Análises](./analysis.md) | [Estatísticas](./statistics.md)*
