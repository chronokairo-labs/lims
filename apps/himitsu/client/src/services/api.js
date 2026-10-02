/**
 * API Service para Himitsu
 * Detecta automaticamente se está rodando no Electron (offline) ou navegador (online)
 */

// Verificar se estamos no Electron
const isElectron = window.electronAPI?.isElectron || false;

// =============================================================================
// SERVIÇOS DE DADOS
// =============================================================================

export const dataService = {
  // Parse de arquivo CSV/TXT no frontend
  parseCSV(text, separator = ',') {
    const lines = text.trim().split('\n');
    const data = lines.map(line => 
      line.split(separator).map(val => {
        const num = parseFloat(val.trim());
        return isNaN(num) ? val.trim() : num;
      })
    );
    return data;
  },

  // Parse arquivo Excel (simplificado - apenas CSV por enquanto)
  async parseFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          // Detectar separador
          const firstLine = text.split('\n')[0];
          let separator = ',';
          if (firstLine.includes(';')) separator = ';';
          else if (firstLine.includes('\t')) separator = '\t';
          
          const data = this.parseCSV(text, separator);
          resolve({ success: true, data, rows: data.length, separator });
        } catch (error) {
          reject({ success: false, message: error.message });
        }
      };
      reader.onerror = () => reject({ success: false, message: 'Erro ao ler arquivo' });
      reader.readAsText(file);
    });
  },
};

// =============================================================================
// SERVIÇOS DE ANÁLISE
// =============================================================================

export const analysisService = {
  // Teste de Dixon
  async dixonTest(values, confidence = 95) {
    if (isElectron) {
      return await window.electronAPI.dixonTest(values, confidence);
    }
    // Fallback: análise local em JavaScript
    return localAnalysis.dixonTest(values, confidence);
  },

  // Estatística Descritiva
  async descriptiveStats(values) {
    if (isElectron) {
      return await window.electronAPI.descriptiveStats(values);
    }
    return localAnalysis.descriptiveStats(values);
  },

  // SVD para Concentração
  async svdConcentration(matrix, normalize = true) {
    if (isElectron) {
      return await window.electronAPI.svdConcentration(matrix, normalize);
    }
    return localAnalysis.svdConcentration(matrix, normalize);
  },

  // SVD para Pureza
  async svdPurity(matrix, normalize = true) {
    if (isElectron) {
      return await window.electronAPI.svdPurity(matrix, normalize);
    }
    return localAnalysis.svdPurity(matrix, normalize);
  },

  // PCA
  async pcaAnalysis(matrix, nComponents = null, scale = true) {
    if (isElectron) {
      return await window.electronAPI.pcaAnalysis(matrix, nComponents, scale);
    }
    return localAnalysis.pcaAnalysis(matrix, nComponents, scale);
  },
};

// =============================================================================
// SERVIÇOS DE RELATÓRIO
// =============================================================================

export const reportService = {
  async generateReport(data, analyses, title, author) {
    if (isElectron) {
      return await window.electronAPI.generateReport(data, analyses, title, author);
    }
    return localAnalysis.generateReport(data, analyses, title, author);
  },

  // Exportar como texto
  exportAsText(report) {
    const blob = new Blob([report.formatted_text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_${new Date().toISOString().slice(0,10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Exportar como JSON
  exportAsJSON(report) {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Exportar dados como CSV
  exportAsCSV(data, filename = 'dados.csv') {
    const csv = data.map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
};

// =============================================================================
// HEALTH CHECK
// =============================================================================

export const healthCheck = async () => {
  if (isElectron) {
    return await window.electronAPI.healthCheck();
  }
  return { 
    status: 'ok', 
    message: 'Himitsu Web (análise local)',
    timestamp: new Date().toISOString(),
    mode: 'browser',
  };
};

// =============================================================================
// ANÁLISE LOCAL (fallback quando não está no Electron)
// Implementação simplificada em JavaScript puro
// =============================================================================

const localAnalysis = {
  // Tabela de valores críticos do Teste de Dixon
  DIXON_CRITICAL: {
    90: { 3: 0.941, 4: 0.765, 5: 0.642, 6: 0.56, 7: 0.507, 8: 0.468, 9: 0.437, 10: 0.412,
          11: 0.392, 12: 0.376, 13: 0.361, 14: 0.349, 15: 0.338, 16: 0.329, 17: 0.32,
          18: 0.313, 19: 0.306, 20: 0.3, 25: 0.277, 30: 0.26 },
    95: { 3: 0.97, 4: 0.829, 5: 0.71, 6: 0.625, 7: 0.568, 8: 0.526, 9: 0.493, 10: 0.466,
          11: 0.444, 12: 0.426, 13: 0.41, 14: 0.396, 15: 0.384, 16: 0.374, 17: 0.365,
          18: 0.356, 19: 0.349, 20: 0.342, 25: 0.317, 30: 0.298 },
    99: { 3: 0.994, 4: 0.926, 5: 0.821, 6: 0.74, 7: 0.68, 8: 0.634, 9: 0.598, 10: 0.568,
          11: 0.542, 12: 0.522, 13: 0.503, 14: 0.488, 15: 0.475, 16: 0.463, 17: 0.452,
          18: 0.442, 19: 0.433, 20: 0.425, 25: 0.393, 30: 0.37 },
  },

  dixonTest(values, confidence = 95) {
    const n = values.length;
    if (n < 3 || n > 30) {
      return { success: false, message: 'Dixon requer entre 3 e 30 valores' };
    }

    const sorted = [...values].sort((a, b) => a - b);
    const range = sorted[n-1] - sorted[0];
    
    if (range === 0) {
      return { success: true, result: { outliers: [], message: 'Todos valores iguais' } };
    }

    const qLow = (sorted[1] - sorted[0]) / range;
    const qHigh = (sorted[n-1] - sorted[n-2]) / range;
    const critical = this.DIXON_CRITICAL[confidence][n] || this.DIXON_CRITICAL[confidence][20];

    const outliers = [];
    if (qLow > critical) outliers.push({ value: sorted[0], position: 'min', q: qLow });
    if (qHigh > critical) outliers.push({ value: sorted[n-1], position: 'max', q: qHigh });

    return {
      success: true,
      result: {
        n, sorted_data: sorted, q_low: qLow, q_high: qHigh,
        critical_value: critical, confidence_level: confidence,
        outliers, clean_data: sorted.filter(v => !outliers.find(o => o.value === v)),
        message: outliers.length ? `${outliers.length} outlier(s)` : 'Sem outliers',
      }
    };
  },

  descriptiveStats(values) {
    const n = values.length;
    const sorted = [...values].sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const variance = values.reduce((a, v) => a + Math.pow(v - mean, 2), 0) / (n - 1);
    const stdDev = Math.sqrt(variance);

    return {
      success: true,
      statistics: {
        n,
        central: { mean, median: sorted[Math.floor(n/2)], mode: null },
        dispersion: { std_dev: stdDev, variance, cv_percent: (stdDev/mean)*100, range: sorted[n-1]-sorted[0] },
        distribution: { min: sorted[0], max: sorted[n-1], q1: sorted[Math.floor(n*0.25)], q3: sorted[Math.floor(n*0.75)] },
      }
    };
  },

  svdConcentration(matrix, normalize) {
    return { success: true, result: { message: 'SVD disponível apenas no modo Electron', n_samples: matrix.length } };
  },

  svdPurity(matrix, normalize) {
    return { success: true, result: { message: 'SVD disponível apenas no modo Electron', n_samples: matrix.length } };
  },

  pcaAnalysis(matrix, nComponents, scale) {
    return { success: true, result: { message: 'PCA disponível apenas no modo Electron', n_samples: matrix.length } };
  },

  generateReport(data, analyses, title, author) {
    return {
      success: true,
      report: {
        metadata: { title, author, generated_at: new Date().toISOString() },
        analyses,
        formatted_text: `Relatório: ${title}\nGerado em: ${new Date().toLocaleString('pt-BR')}\n`,
      }
    };
  },
};

export default { dataService, analysisService, reportService, healthCheck, isElectron };