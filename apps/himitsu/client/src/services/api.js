import axios from 'axios';

// Configurar axios para API R/Plumber
export const api = axios.create({
  baseURL: 'http://localhost:5000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Erro na API:', error);
    return Promise.reject(error);
  }
);

// =============================================================================
// SERVIÇOS DE DADOS
// =============================================================================

export const dataService = {
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/api/data/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async parseData(data) {
    const response = await api.post('/api/data/parse', { data });
    return response.data;
  },
};

// =============================================================================
// SERVIÇOS DE ANÁLISE
// =============================================================================

export const analysisService = {
  // Teste de Dixon
  async dixonTest(values, confidence = 0.95) {
    const response = await api.post('/api/analysis/dixon', {
      values,
      confidence,
    });
    return response.data;
  },

  // Estatística Descritiva
  async descriptiveStats(values) {
    const response = await api.post('/api/analysis/descriptive', { values });
    return response.data;
  },

  // SVD para Concentração
  async svdConcentration(matrix, normalize = true) {
    const response = await api.post('/api/analysis/svd/concentration', {
      matrix,
      normalize,
    });
    return response.data;
  },

  // SVD para Pureza
  async svdPurity(matrix, normalize = true) {
    const response = await api.post('/api/analysis/svd/purity', {
      matrix,
      normalize,
    });
    return response.data;
  },

  // PCA
  async pcaAnalysis(matrix, nComponents = null, scale = true) {
    const response = await api.post('/api/analysis/pca', {
      matrix,
      n_components: nComponents,
      scale,
    });
    return response.data;
  },
};

// =============================================================================
// SERVIÇOS DE RELATÓRIO
// =============================================================================

export const reportService = {
  async generateReport(data, analyses, title, author) {
    const response = await api.post('/api/report/generate', {
      data,
      analyses,
      title,
      author,
    });
    return response.data;
  },
};

// =============================================================================
// HEALTH CHECK
// =============================================================================

export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    return { status: 'error', message: 'Servidor R não disponível' };
  }
};

export default api;