/**
 * Himitsu - Motor de Análise Estatística em JavaScript
 * Implementação completa de Dixon, Estatística Descritiva, SVD e PCA
 */

const math = require('mathjs');
const ss = require('simple-statistics');

// ============================================================================
// TABELA DE VALORES CRÍTICOS DO TESTE DE DIXON
// Fonte: Dixon, W.J. (1953) - valores idênticos ao R
// ============================================================================
const DIXON_CRITICAL_VALUES = {
  90: {
    3: 0.886, 4: 0.679, 5: 0.557, 6: 0.482, 7: 0.434, 8: 0.399, 9: 0.370, 10: 0.349,
    11: 0.332, 12: 0.318, 13: 0.305, 14: 0.294, 15: 0.285, 16: 0.277, 17: 0.269,
    18: 0.263, 19: 0.258, 20: 0.252, 21: 0.247, 22: 0.242, 23: 0.238, 24: 0.234,
    25: 0.230, 26: 0.226, 27: 0.223, 28: 0.220, 29: 0.217, 30: 0.214,
  },
  95: {
    3: 0.941, 4: 0.765, 5: 0.642, 6: 0.560, 7: 0.507, 8: 0.468, 9: 0.437, 10: 0.412,
    11: 0.392, 12: 0.376, 13: 0.361, 14: 0.349, 15: 0.338, 16: 0.329, 17: 0.320,
    18: 0.313, 19: 0.306, 20: 0.300, 21: 0.295, 22: 0.290, 23: 0.285, 24: 0.281,
    25: 0.277, 26: 0.273, 27: 0.269, 28: 0.266, 29: 0.263, 30: 0.260,
  },
  99: {
    3: 0.976, 4: 0.846, 5: 0.729, 6: 0.644, 7: 0.586, 8: 0.543, 9: 0.510, 10: 0.483,
    11: 0.460, 12: 0.441, 13: 0.425, 14: 0.411, 15: 0.399, 16: 0.388, 17: 0.379,
    18: 0.371, 19: 0.363, 20: 0.356, 21: 0.350, 22: 0.344, 23: 0.338, 24: 0.333,
    25: 0.329, 26: 0.324, 27: 0.320, 28: 0.316, 29: 0.312, 30: 0.309,
  },
};

// ============================================================================
// TESTE DE DIXON
// ============================================================================
function dixonTest(values, confidence = 95) {
  if (!Array.isArray(values) || values.length < 3) {
    throw new Error('São necessários pelo menos 3 valores para o Teste de Dixon');
  }

  if (values.length > 30) {
    throw new Error('O Teste de Dixon suporta no máximo 30 valores');
  }

  const numericValues = values.map(Number).filter((v) => !isNaN(v));
  if (numericValues.length !== values.length) {
    throw new Error('Todos os valores devem ser numéricos');
  }

  const n = numericValues.length;
  const sorted = [...numericValues].sort((a, b) => a - b);
  const range = sorted[n - 1] - sorted[0];

  if (range === 0) {
    return {
      n,
      sorted_data: sorted,
      range,
      q_low: 0,
      q_high: 0,
      critical_value: DIXON_CRITICAL_VALUES[confidence][n],
      confidence_level: confidence,
      low_outlier: false,
      high_outlier: false,
      outliers: [],
      message: 'Todos os valores são iguais - não há outliers',
    };
  }

  // Calcular Q para valor mínimo e máximo
  const qLow = (sorted[1] - sorted[0]) / range;
  const qHigh = (sorted[n - 1] - sorted[n - 2]) / range;
  const criticalValue = DIXON_CRITICAL_VALUES[confidence][n];

  const lowOutlier = qLow > criticalValue;
  const highOutlier = qHigh > criticalValue;
  const outliers = [];

  if (lowOutlier) outliers.push({ value: sorted[0], position: 'min', q: qLow });
  if (highOutlier) outliers.push({ value: sorted[n - 1], position: 'max', q: qHigh });

  // Criar dados limpos sem outliers
  let cleanData = [...sorted];
  if (highOutlier) cleanData.pop();
  if (lowOutlier) cleanData.shift();

  return {
    n,
    sorted_data: sorted,
    range,
    q_low: parseFloat(qLow.toFixed(4)),
    q_high: parseFloat(qHigh.toFixed(4)),
    critical_value: criticalValue,
    confidence_level: confidence,
    low_outlier: lowOutlier,
    high_outlier: highOutlier,
    outliers,
    clean_data: cleanData,
    message:
      outliers.length === 0
        ? `Nenhum outlier detectado (α = ${100 - confidence}%)`
        : `${outliers.length} outlier(s) detectado(s) (α = ${100 - confidence}%)`,
  };
}

// ============================================================================
// ESTATÍSTICA DESCRITIVA
// ============================================================================
function descriptiveStatistics(values) {
  if (!Array.isArray(values) || values.length < 2) {
    throw new Error('São necessários pelo menos 2 valores para estatística descritiva');
  }

  const numericValues = values.map(Number).filter((v) => !isNaN(v));
  if (numericValues.length !== values.length) {
    throw new Error('Todos os valores devem ser numéricos');
  }

  const n = numericValues.length;
  const sorted = [...numericValues].sort((a, b) => a - b);

  // Medidas de tendência central
  const mean = ss.mean(numericValues);
  const median = ss.median(numericValues);
  const mode = calculateMode(numericValues);

  // Medidas de dispersão
  const stdDev = ss.standardDeviation(numericValues);
  const variance = ss.variance(numericValues);
  const cv = mean !== 0 ? (stdDev / Math.abs(mean)) * 100 : null;
  const range = sorted[n - 1] - sorted[0];

  // Quartis e IQR
  const q1 = ss.quantile(sorted, 0.25);
  const q2 = ss.quantile(sorted, 0.5);
  const q3 = ss.quantile(sorted, 0.75);
  const iqr = q3 - q1;

  // Distribuição
  const skewness = calculateSkewness(numericValues, mean, stdDev);
  const kurtosis = calculateKurtosis(numericValues, mean, stdDev);

  // Erro padrão
  const standardError = stdDev / Math.sqrt(n);

  // Intervalo de confiança 95%
  const ci95 = 1.96 * standardError;

  return {
    n,
    central: {
      mean: parseFloat(mean.toFixed(6)),
      median: parseFloat(median.toFixed(6)),
      mode: mode !== null ? parseFloat(mode.toFixed(6)) : null,
    },
    dispersion: {
      std_dev: parseFloat(stdDev.toFixed(6)),
      variance: parseFloat(variance.toFixed(6)),
      cv_percent: cv !== null ? parseFloat(cv.toFixed(4)) : null,
      range: parseFloat(range.toFixed(6)),
      iqr: parseFloat(iqr.toFixed(6)),
      standard_error: parseFloat(standardError.toFixed(6)),
    },
    distribution: {
      min: sorted[0],
      max: sorted[n - 1],
      q1: parseFloat(q1.toFixed(6)),
      q2: parseFloat(q2.toFixed(6)),
      q3: parseFloat(q3.toFixed(6)),
      skewness: parseFloat(skewness.toFixed(6)),
      kurtosis: parseFloat(kurtosis.toFixed(6)),
    },
    confidence: {
      ci_95_lower: parseFloat((mean - ci95).toFixed(6)),
      ci_95_upper: parseFloat((mean + ci95).toFixed(6)),
      ci_95_margin: parseFloat(ci95.toFixed(6)),
    },
    interpretation: {
      skewness:
        Math.abs(skewness) < 0.5
          ? 'Simétrica'
          : skewness > 0
          ? 'Assimetria positiva (cauda direita)'
          : 'Assimetria negativa (cauda esquerda)',
      kurtosis:
        Math.abs(kurtosis - 3) < 0.5
          ? 'Mesocúrtica (normal)'
          : kurtosis > 3
          ? 'Leptocúrtica (caudas pesadas)'
          : 'Platicúrtica (caudas leves)',
      cv:
        cv !== null
          ? cv < 10
            ? 'Baixa variabilidade'
            : cv < 20
            ? 'Variabilidade moderada'
            : 'Alta variabilidade'
          : null,
    },
  };
}

function calculateMode(values) {
  const counts = {};
  values.forEach((v) => {
    counts[v] = (counts[v] || 0) + 1;
  });

  let maxCount = 0;
  let mode = null;
  let multiModal = false;

  for (const [value, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      mode = parseFloat(value);
      multiModal = false;
    } else if (count === maxCount) {
      multiModal = true;
    }
  }

  return maxCount > 1 && !multiModal ? mode : null;
}

function calculateSkewness(values, mean, stdDev) {
  if (stdDev === 0) return 0;
  const n = values.length;
  const sum = values.reduce((acc, v) => acc + Math.pow((v - mean) / stdDev, 3), 0);
  return (n / ((n - 1) * (n - 2))) * sum;
}

function calculateKurtosis(values, mean, stdDev) {
  if (stdDev === 0) return 0;
  const n = values.length;
  const sum = values.reduce((acc, v) => acc + Math.pow((v - mean) / stdDev, 4), 0);
  const kurtosis =
    ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * sum -
    (3 * Math.pow(n - 1, 2)) / ((n - 2) * (n - 3));
  return kurtosis + 3; // Excesso de curtose + 3 = curtose
}

// ============================================================================
// SVD (Singular Value Decomposition)
// ============================================================================
function svdConcentration(matrix, normalize = true) {
  if (!Array.isArray(matrix) || matrix.length < 2) {
    throw new Error('A matriz deve ter pelo menos 2 linhas (amostras)');
  }

  const rows = matrix.length;
  const cols = matrix[0].length;

  if (cols < 2) {
    throw new Error('A matriz deve ter pelo menos 2 colunas (analitos)');
  }

  // Converter para matriz numérica
  let M = matrix.map((row) => row.map(Number));

  // Normalizar se solicitado (z-score)
  let scalingParams = null;
  if (normalize) {
    scalingParams = [];
    for (let j = 0; j < cols; j++) {
      const column = M.map((row) => row[j]);
      const mean = ss.mean(column);
      const std = ss.standardDeviation(column) || 1;
      scalingParams.push({ mean, std });
      for (let i = 0; i < rows; i++) {
        M[i][j] = (M[i][j] - mean) / std;
      }
    }
  }

  // Calcular SVD usando mathjs
  const { U, S, V } = computeSVD(M);

  // Calcular variância explicada
  const singularValues = S;
  const totalVariance = singularValues.reduce((a, b) => a + b * b, 0);
  const varianceExplained = singularValues.map(
    (s) => ((s * s) / totalVariance) * 100
  );
  const cumulativeVariance = varianceExplained.reduce((acc, v, i) => {
    acc.push((acc[i - 1] || 0) + v);
    return acc;
  }, []);

  // Scores das amostras (U * S)
  const scores = U.map((row, i) =>
    row.map((u, j) => parseFloat((u * singularValues[j]).toFixed(6)))
  );

  // Loadings das variáveis (V^T)
  const loadings = V;

  // Identificar componentes importantes (variância > 5%)
  const importantComponents = varianceExplained.filter((v) => v > 5).length;

  return {
    n_samples: rows,
    n_variables: cols,
    normalized: normalize,
    singular_values: singularValues.map((s) => parseFloat(s.toFixed(6))),
    variance_explained: varianceExplained.map((v) => parseFloat(v.toFixed(2))),
    cumulative_variance: cumulativeVariance.map((v) => parseFloat(v.toFixed(2))),
    important_components: importantComponents,
    scores: scores,
    loadings: loadings.map((row) =>
      row.map((v) => parseFloat(v.toFixed(6)))
    ),
    scaling_params: scalingParams,
    interpretation: {
      dominant_component_variance: parseFloat(varianceExplained[0].toFixed(2)),
      components_for_80_variance:
        cumulativeVariance.findIndex((v) => v >= 80) + 1 || cols,
      complexity: importantComponents > 2 ? 'Alta' : importantComponents > 1 ? 'Moderada' : 'Baixa',
    },
  };
}

function svdPurity(matrix, normalize = true) {
  // Executar SVD base
  const svdResult = svdConcentration(matrix, normalize);

  // Análises específicas para pureza
  const rows = matrix.length;
  const cols = matrix[0].length;

  // Calcular scores de anomalia baseado na distância de reconstrução
  const anomalyScores = [];
  const nComponents = Math.min(2, svdResult.singular_values.length);

  for (let i = 0; i < rows; i++) {
    let reconstructed = new Array(cols).fill(0);
    for (let k = 0; k < nComponents; k++) {
      for (let j = 0; j < cols; j++) {
        reconstructed[j] += svdResult.scores[i][k] * svdResult.loadings[k][j];
      }
    }

    // Calcular erro de reconstrução
    let M = normalize ? normalizeRow(matrix[i], svdResult.scaling_params) : matrix[i];
    let error = 0;
    for (let j = 0; j < cols; j++) {
      error += Math.pow(M[j] - reconstructed[j], 2);
    }
    anomalyScores.push(parseFloat(Math.sqrt(error).toFixed(6)));
  }

  // Identificar amostras anômalas (score > média + 2*std)
  const meanScore = ss.mean(anomalyScores);
  const stdScore = ss.standardDeviation(anomalyScores);
  const threshold = meanScore + 2 * stdScore;
  const anomalies = anomalyScores
    .map((score, idx) => ({ sample_index: idx, score, is_anomaly: score > threshold }))
    .filter((a) => a.is_anomaly);

  // Ranking de variáveis por contribuição para impureza
  const impurityContributions = svdResult.loadings[0].map((load, idx) => ({
    variable_index: idx,
    contribution: parseFloat(Math.abs(load * svdResult.singular_values[0]).toFixed(6)),
  }));
  impurityContributions.sort((a, b) => b.contribution - a.contribution);

  return {
    ...svdResult,
    purity_analysis: {
      n_samples: rows,
      n_impurities: cols,
      anomaly_scores: anomalyScores,
      threshold: parseFloat(threshold.toFixed(6)),
      anomaly_samples: anomalies.map(a => ({ 
        sample_index: a.sample_index, 
        error: a.score 
      })),
      n_anomalies: anomalies.length,
      impurity_ranking: impurityContributions.map(ic => ({
        variable_index: ic.variable_index,
        contribution: parseFloat((Math.abs(ic.contribution) / impurityContributions[0].contribution * 100).toFixed(2))
      })),
      overall_purity_score: parseFloat(
        (100 - (anomalies.length / rows) * 100).toFixed(2)
      ),
    },
    interpretation: {
      ...svdResult.interpretation,
      quality:
        anomalies.length === 0
          ? 'Excelente - sem anomalias detectadas'
          : anomalies.length <= rows * 0.05
          ? 'Boa - poucas anomalias'
          : 'Requer atenção - múltiplas anomalias',
    },
  };
}

function normalizeRow(row, scalingParams) {
  return row.map((v, j) => (v - scalingParams[j].mean) / scalingParams[j].std);
}

// ============================================================================
// PCA (Principal Component Analysis)
// ============================================================================
function pcaAnalysis(matrix, nComponents = null, scale = true) {
  if (!Array.isArray(matrix) || matrix.length < 2) {
    throw new Error('A matriz deve ter pelo menos 2 linhas (amostras)');
  }

  const rows = matrix.length;
  const cols = matrix[0].length;

  if (cols < 2) {
    throw new Error('A matriz deve ter pelo menos 2 colunas (variáveis)');
  }

  // Converter e centralizar/escalar os dados
  let M = matrix.map((row) => row.map(Number));
  const columnMeans = [];
  const columnStds = [];

  for (let j = 0; j < cols; j++) {
    const column = M.map((row) => row[j]);
    const mean = ss.mean(column);
    const std = scale ? ss.standardDeviation(column) || 1 : 1;
    columnMeans.push(mean);
    columnStds.push(std);

    for (let i = 0; i < rows; i++) {
      M[i][j] = (M[i][j] - mean) / std;
    }
  }

  // Calcular matriz de correlação/covariância
  const correlationMatrix = [];
  for (let i = 0; i < cols; i++) {
    correlationMatrix[i] = [];
    for (let j = 0; j < cols; j++) {
      let sum = 0;
      for (let k = 0; k < rows; k++) {
        sum += M[k][i] * M[k][j];
      }
      correlationMatrix[i][j] = sum / (rows - 1);
    }
  }

  // Calcular autovalores e autovetores
  const eigen = computeEigen(correlationMatrix);

  // Ordenar por autovalor decrescente
  const sorted = eigen.values
    .map((val, idx) => ({ value: val, vector: eigen.vectors[idx] }))
    .sort((a, b) => b.value - a.value);

  const eigenvalues = sorted.map((s) => s.value);
  const eigenvectors = sorted.map((s) => s.vector);

  // Variância explicada
  const totalVariance = eigenvalues.reduce((a, b) => a + b, 0);
  const varianceExplained = eigenvalues.map((v) => (v / totalVariance) * 100);
  const cumulativeVariance = varianceExplained.reduce((acc, v, i) => {
    acc.push((acc[i - 1] || 0) + v);
    return acc;
  }, []);

  // Determinar número de componentes
  const maxComponents = Math.min(rows - 1, cols);
  const selectedComponents =
    nComponents !== null
      ? Math.min(nComponents, maxComponents)
      : eigenvalues.filter((v) => v > 1).length || 2;

  // Calcular scores (projeção das amostras nos componentes principais)
  const scores = [];
  for (let i = 0; i < rows; i++) {
    const score = [];
    for (let j = 0; j < selectedComponents; j++) {
      let s = 0;
      for (let k = 0; k < cols; k++) {
        s += M[i][k] * eigenvectors[j][k];
      }
      score.push(parseFloat(s.toFixed(6)));
    }
    scores.push(score);
  }

  // Loadings
  const loadings = eigenvectors
    .slice(0, selectedComponents)
    .map((vec) => vec.map((v) => parseFloat(v.toFixed(6))));

  // Contribuição das variáveis
  const variableContributions = [];
  for (let j = 0; j < cols; j++) {
    const contrib = [];
    for (let pc = 0; pc < selectedComponents; pc++) {
      contrib.push(
        parseFloat(
          ((Math.pow(loadings[pc][j], 2) * eigenvalues[pc]) / totalVariance * 100).toFixed(2)
        )
      );
    }
    variableContributions.push(contrib);
  }

  return {
    n_samples: rows,
    n_variables: cols,
    n_components: selectedComponents,
    scaled: scale,
    eigenvalues: eigenvalues.map((v) => parseFloat(v.toFixed(6))),
    variance_explained: varianceExplained.map((v) => parseFloat(v.toFixed(2))),
    cumulative_variance: cumulativeVariance.map((v) => parseFloat(v.toFixed(2))),
    scores: scores,
    loadings: loadings,
    variable_contributions: variableContributions,
    correlation_matrix: correlationMatrix.map((row) =>
      row.map((v) => parseFloat(v.toFixed(4)))
    ),
    preprocessing: {
      column_means: columnMeans.map((v) => parseFloat(v.toFixed(6))),
      column_stds: columnStds.map((v) => parseFloat(v.toFixed(6))),
    },
    interpretation: {
      kaiser_criterion: eigenvalues.filter((v) => v > 1).length,
      components_for_80_variance:
        cumulativeVariance.findIndex((v) => v >= 80) + 1 || cols,
      pc1_variance: parseFloat(varianceExplained[0].toFixed(2)),
      pc2_variance: parseFloat(varianceExplained[1]?.toFixed(2) || 0),
    },
  };
}

// ============================================================================
// FUNÇÕES AUXILIARES DE ÁLGEBRA LINEAR
// ============================================================================
function computeSVD(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;

  // Para matrizes pequenas, usar math.js SVD
  try {
    const M = math.matrix(matrix);
    const svdResult = math.svd(M);

    // Extrair U, S, V
    const U = svdResult.U.toArray();
    const S = [];
    const diagS = svdResult.S;
    for (let i = 0; i < Math.min(rows, cols); i++) {
      S.push(typeof diagS.get === 'function' ? diagS.get([i, i]) : diagS[i][i]);
    }
    const V = svdResult.V.toArray();

    // Transpor V para obter V^T
    const VT = [];
    for (let i = 0; i < V[0].length; i++) {
      VT[i] = [];
      for (let j = 0; j < V.length; j++) {
        VT[i][j] = V[j][i];
      }
    }

    return { U, S, V: VT };
  } catch (e) {
    // Fallback: usar power iteration
    return computeSVDPowerIteration(matrix);
  }
}

function computeSVDPowerIteration(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const k = Math.min(rows, cols);

  // A^T * A
  const ATA = [];
  for (let i = 0; i < cols; i++) {
    ATA[i] = [];
    for (let j = 0; j < cols; j++) {
      let sum = 0;
      for (let m = 0; m < rows; m++) {
        sum += matrix[m][i] * matrix[m][j];
      }
      ATA[i][j] = sum;
    }
  }

  const eigen = computeEigen(ATA);
  const S = eigen.values.map((v) => Math.sqrt(Math.max(0, v)));
  const V = eigen.vectors;

  // U = A * V * S^-1
  const U = [];
  for (let i = 0; i < rows; i++) {
    U[i] = [];
    for (let j = 0; j < k; j++) {
      let sum = 0;
      for (let m = 0; m < cols; m++) {
        sum += matrix[i][m] * V[j][m];
      }
      U[i][j] = S[j] > 1e-10 ? sum / S[j] : 0;
    }
  }

  return { U, S, V };
}

function computeEigen(matrix) {
  const n = matrix.length;
  const maxIter = 100;
  const tolerance = 1e-10;

  // Clonar matriz
  let A = matrix.map((row) => [...row]);
  let V = [];
  for (let i = 0; i < n; i++) {
    V[i] = [];
    for (let j = 0; j < n; j++) {
      V[i][j] = i === j ? 1 : 0;
    }
  }

  // Algoritmo de Jacobi para matrizes simétricas
  for (let iter = 0; iter < maxIter; iter++) {
    // Encontrar maior elemento off-diagonal
    let maxVal = 0;
    let p = 0,
      q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[i][j]) > maxVal) {
          maxVal = Math.abs(A[i][j]);
          p = i;
          q = j;
        }
      }
    }

    if (maxVal < tolerance) break;

    // Calcular rotação
    const theta =
      Math.abs(A[q][q] - A[p][p]) < tolerance
        ? Math.PI / 4
        : 0.5 * Math.atan((2 * A[p][q]) / (A[q][q] - A[p][p]));
    const c = Math.cos(theta);
    const s = Math.sin(theta);

    // Aplicar rotação
    const newA = A.map((row) => [...row]);
    for (let i = 0; i < n; i++) {
      newA[i][p] = c * A[i][p] - s * A[i][q];
      newA[i][q] = s * A[i][p] + c * A[i][q];
      newA[p][i] = newA[i][p];
      newA[q][i] = newA[i][q];
    }
    newA[p][p] = c * c * A[p][p] - 2 * s * c * A[p][q] + s * s * A[q][q];
    newA[q][q] = s * s * A[p][p] + 2 * s * c * A[p][q] + c * c * A[q][q];
    newA[p][q] = 0;
    newA[q][p] = 0;
    A = newA;

    // Atualizar autovetores
    const newV = V.map((row) => [...row]);
    for (let i = 0; i < n; i++) {
      newV[i][p] = c * V[i][p] - s * V[i][q];
      newV[i][q] = s * V[i][p] + c * V[i][q];
    }
    V = newV;
  }

  // Extrair autovalores e autovetores
  const eigenvalues = [];
  const eigenvectors = [];
  for (let i = 0; i < n; i++) {
    eigenvalues.push(A[i][i]);
    const vec = [];
    for (let j = 0; j < n; j++) {
      vec.push(V[j][i]);
    }
    eigenvectors.push(vec);
  }

  return { values: eigenvalues, vectors: eigenvectors };
}

// ============================================================================
// GERADOR DE RELATÓRIO
// ============================================================================
function generateReport(data, analyses, title = 'Relatório de Análise', author = '') {
  const timestamp = new Date().toISOString();

  const report = {
    metadata: {
      title,
      author,
      generated_at: timestamp,
      software: 'Himitsu - Análise de Amostragem Química v1.0',
    },
    summary: {
      total_samples: data?.length || 0,
      analyses_performed: Object.keys(analyses || {}).length,
      analyses_types: Object.keys(analyses || {}),
    },
    data: data,
    analyses: analyses,
    formatted_text: generateTextReport(data, analyses, title, author, timestamp),
  };

  return report;
}

function generateTextReport(data, analyses, title, author, timestamp) {
  let text = `
================================================================================
${title.toUpperCase()}
================================================================================
Gerado em: ${new Date(timestamp).toLocaleString('pt-BR')}
${author ? `Autor: ${author}` : ''}
Software: Himitsu - Análise de Amostragem Química v1.0
================================================================================

`;

  if (analyses?.dixon) {
    text += `
--- TESTE DE DIXON ---
Amostras analisadas: ${analyses.dixon.n}
Nível de confiança: ${analyses.dixon.confidence_level}%
Valor crítico: ${analyses.dixon.critical_value}
Q (mínimo): ${analyses.dixon.q_low}
Q (máximo): ${analyses.dixon.q_high}
Resultado: ${analyses.dixon.message}
${
  analyses.dixon.outliers?.length > 0
    ? `Outliers detectados: ${analyses.dixon.outliers.map((o) => o.value).join(', ')}`
    : ''
}

`;
  }

  if (analyses?.descriptive) {
    const desc = analyses.descriptive;
    text += `
--- ESTATÍSTICA DESCRITIVA ---
N: ${desc.n}

Tendência Central:
  Média: ${desc.central.mean}
  Mediana: ${desc.central.median}
  Moda: ${desc.central.mode || 'N/A'}

Dispersão:
  Desvio Padrão: ${desc.dispersion.std_dev}
  Variância: ${desc.dispersion.variance}
  CV%: ${desc.dispersion.cv_percent}%
  Amplitude: ${desc.dispersion.range}
  IQR: ${desc.dispersion.iqr}

Distribuição:
  Mínimo: ${desc.distribution.min}
  Q1: ${desc.distribution.q1}
  Q2: ${desc.distribution.q2}
  Q3: ${desc.distribution.q3}
  Máximo: ${desc.distribution.max}
  Assimetria: ${desc.distribution.skewness} (${desc.interpretation.skewness})
  Curtose: ${desc.distribution.kurtosis} (${desc.interpretation.kurtosis})

IC 95%: [${desc.confidence.ci_95_lower}, ${desc.confidence.ci_95_upper}]

`;
  }

  if (analyses?.pca) {
    const pca = analyses.pca;
    text += `
--- ANÁLISE DE COMPONENTES PRINCIPAIS (PCA) ---
Amostras: ${pca.n_samples}
Variáveis: ${pca.n_variables}
Componentes selecionados: ${pca.n_components}

Variância Explicada:
${pca.variance_explained.map((v, i) => `  PC${i + 1}: ${v}%`).join('\n')}

Variância Acumulada: ${pca.cumulative_variance[pca.n_components - 1]}%

Critério de Kaiser (eigenvalue > 1): ${pca.interpretation.kaiser_criterion} componentes

`;
  }

  if (analyses?.svd_concentration) {
    const svd = analyses.svd_concentration;
    text += `
--- SVD CONCENTRAÇÃO ---
Amostras: ${svd.n_samples}
Variáveis: ${svd.n_variables}
Componentes importantes: ${svd.important_components}

Variância Explicada pelo 1º componente: ${svd.interpretation.dominant_component_variance}%
Complexidade: ${svd.interpretation.complexity}

`;
  }

  if (analyses?.svd_purity) {
    const svd = analyses.svd_purity;
    text += `
--- SVD PUREZA ---
Score de Pureza Geral: ${svd.purity_analysis.overall_purity_score}%
Anomalias detectadas: ${svd.purity_analysis.n_anomalies}
Qualidade: ${svd.interpretation.quality}

`;
  }

  text += `
================================================================================
FIM DO RELATÓRIO
================================================================================
`;

  return text;
}

// ============================================================================
// EXPORTS
// ============================================================================
module.exports = {
  dixonTest,
  descriptiveStatistics,
  svdConcentration,
  svdPurity,
  pcaAnalysis,
  generateReport,
};
