# 📊 Módulo de Análise Estatística

## Visão Geral

O módulo de análise estatística fornece ferramentas para processamento, validação e interpretação de dados analíticos laboratoriais.

---

## Funcionalidades

### 1. Estatística Descritiva

Análise exploratória completa dos dados químicos.

#### Métricas Calculadas

**Tendência Central:**
- Média aritmética
- Mediana
- Moda

**Dispersão:**
- Desvio padrão
- Variância
- Coeficiente de variação (CV%)
- Amplitude
- Intervalo interquartil (IQR)

**Distribuição:**
- Assimetria (skewness)
- Curtose
- Quartis (Q1, Q2, Q3)
- Valores mínimo e máximo

---

### 2. Teste de Dixon (Detecção de Outliers)

Identificação de valores discrepantes em conjuntos de dados analíticos.

#### Metodologia

- Aplicação do teste Q de Dixon
- Níveis de confiança: 90%, 95% e 99%
- Processamento automático de replicatas

#### Fórmula

```
Q = |x_suspeito - x_vizinho| / (x_max - x_min)
```

Onde:
- `x_suspeito`: valor potencialmente outlier
- `x_vizinho`: valor mais próximo
- `x_max`, `x_min`: valores extremos do conjunto

#### Interpretação

| Nível de Confiança | Ação |
|--------------------|------|
| Q < Q_crítico | Valor aceito |
| Q > Q_crítico | Outlier detectado |

---

### 3. Decomposição em Valores Singulares (SVD)

Análise multivariada para identificar padrões em matrizes de concentração.

#### Processo

1. Organização dos dados em matriz (amostras × analitos)
2. Normalização/padronização dos dados
3. Decomposição: `A = U × Σ × V^T`
4. Análise dos valores singulares principais

#### Aplicações

- **Concentração**: Padrões de concentração entre lotes
- **Pureza**: Perfis de impurezas e degradação
- Comparação de lotes de produção
- Identificação de contaminantes sistemáticos

#### Saídas

- Ranking de componentes por importância
- Redução de dimensionalidade
- Detecção de amostras anômalas
- Correlações entre analitos

---

### 4. Análise de Componentes Principais (PCA)

Redução de dimensionalidade e visualização de dados.

#### Funcionalidades

**Análise exploratória:**
- Projeção dos dados em componentes principais
- Gráficos de scores (PC1 vs PC2, etc.)
- Gráficos de loadings
- Biplot combinando scores e loadings

**Interpretação:**
- % de variância explicada por componente
- Scree plot para seleção de componentes
- Identificação de clusters
- Detecção de outliers multivariados

#### Visualizações

```
         PC2
          │
          │    ○ Lote A
          │  ○   ○
     ─────┼─────────── PC1
       ●  │ ●
     ● ●  │
          │    ● Lote B
```

---

## Fluxo de Trabalho

```
┌─────────────────┐
│ 1. Importação   │
│    de Dados     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 2. Amostragem   │
│    Simples      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 3. Teste Dixon  │◀── Limpeza de outliers
│    (Outliers)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 4. Estatística  │◀── Análise exploratória
│    Descritiva   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│ 5. Análise Multivariada         │
│                                 │
│  ┌─────────┐ ┌─────┐ ┌─────┐   │
│  │   SVD   │ │ SVD │ │ PCA │   │
│  │ Conc.   │ │Purez│ │     │   │
│  └─────────┘ └─────┘ └─────┘   │
└─────────────────┬───────────────┘
                  │
                  ▼
         ┌────────────────┐
         │ 6. Relatório   │
         └────────────────┘
```

---

## Implementação Técnica

### Bibliotecas Utilizadas

**JavaScript/Node.js:**
```javascript
const mathjs = require('mathjs');
const simple_statistics = require('simple-statistics');
```

**Futuro (R Integration):**
```r
library(stats)      # PCA nativo
library(FactoMineR) # PCA avançado
library(outliers)   # Teste de Dixon
```

### Exemplo de Uso

```javascript
// Calcular estatísticas descritivas
const stats = {
  mean: simple_statistics.mean(data),
  median: simple_statistics.median(data),
  stdDev: simple_statistics.standardDeviation(data),
  variance: simple_statistics.variance(data),
  cv: (stdDev / mean) * 100
};

// Teste de Dixon
function dixonTest(data, confidence = 0.95) {
  const sorted = [...data].sort((a, b) => a - b);
  const n = sorted.length;
  const range = sorted[n-1] - sorted[0];
  
  // Q para valor mínimo
  const Q_min = (sorted[1] - sorted[0]) / range;
  // Q para valor máximo
  const Q_max = (sorted[n-1] - sorted[n-2]) / range;
  
  return { Q_min, Q_max, criticalValue: getCriticalValue(n, confidence) };
}
```

---

## Referências

- Dixon, W.J. (1953). "Processing Data for Outliers"
- Jolliffe, I.T. (2002). "Principal Component Analysis"
- PASSARI et al. "Estatística Aplicada à Química: Dez Dúvidas Comuns" - Quim. Nova, Vol. 34, 2011

---

*Veja também: [Detecção de Anomalias](./anomaly-detection.md) | [Análises Químicas](./analysis.md)*
