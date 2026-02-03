import axios from 'axios';

// Configurar axios
export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// Interceptor para adicionar token às requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para tratar respostas de erro
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Serviços de autenticação
export const authService = {
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  async register(userData) {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  async getProfile() {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Serviços de usuários
export const userService = {
  async getAllUsers(params = {}) {
    const response = await api.get('/users', { params });
    return response.data;
  },

  async getUserById(id) {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  async createUser(userData) {
    const response = await api.post('/users', userData);
    return response.data;
  },

  async updateUser(id, userData) {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  async deleteUser(id) {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  async getUserStats() {
    const response = await api.get('/users/stats');
    return response.data;
  }
};

// Serviços de amostras
export const sampleService = {
  async createSample(sampleData) {
    const response = await api.post('/samples', sampleData);
    return response.data;
  },

  async getSamples(filters = {}) {
    const response = await api.get('/samples', { params: filters });
    return response.data;
  },

  async getSampleById(id) {
    const response = await api.get(`/samples/${id}`);
    return response.data;
  },

  async updateSample(id, data) {
    const response = await api.put(`/samples/${id}`, data);
    return response.data;
  },

  async deleteSample(id) {
    const response = await api.delete(`/samples/${id}`);
    return response.data;
  },

  async getSampleStatistics() {
    const response = await api.get('/samples/statistics');
    return response.data;
  }
};

// Serviços de análises
export const analysisService = {
  async createAnalysis(analysisData) {
    const response = await api.post('/analysis', analysisData);
    return response.data;
  },

  async getAllAnalyses(params = {}) {
    const response = await api.get('/analysis', { params });
    return response.data;
  },

  async getAnalysisById(id) {
    const response = await api.get(`/analysis/${id}`);
    return response.data;
  },

  async updateAnalysis(id, data) {
    const response = await api.put(`/analysis/${id}`, data);
    return response.data;
  },

  async detectAnomalies(id) {
    const response = await api.post(`/analysis/${id}/detect-anomalies`);
    return response.data;
  },

  async getStatistics() {
    const response = await api.get('/analysis/statistics');
    return response.data;
  }
};

// Serviços de ordens de trabalho
export const workOrderService = {
  async createWorkOrder(workOrderData) {
    const response = await api.post('/work-orders', workOrderData);
    return response.data;
  },

  async getWorkOrders(params = {}) {
    const response = await api.get('/work-orders', { params });
    return response.data;
  },

  async getWorkOrderById(id) {
    const response = await api.get(`/work-orders/${id}`);
    return response.data;
  },

  async updateWorkOrder(id, data) {
    const response = await api.put(`/work-orders/${id}`, data);
    return response.data;
  },

  async deleteWorkOrder(id) {
    const response = await api.delete(`/work-orders/${id}`);
    return response.data;
  },

  async getStatistics() {
    const response = await api.get('/work-orders/statistics');
    return response.data;
  }
};

// Serviços de instrumentos
export const instrumentService = {
  async createInstrument(instrumentData) {
    const response = await api.post('/instruments', instrumentData);
    return response.data;
  },

  async getAllInstruments(params = {}) {
    const response = await api.get('/instruments', { params });
    return response.data;
  },

  async getInstrumentById(id) {
    const response = await api.get(`/instruments/${id}`);
    return response.data;
  },

  async updateInstrument(id, data) {
    const response = await api.put(`/instruments/${id}`, data);
    return response.data;
  },

  async deleteInstrument(id) {
    const response = await api.delete(`/instruments/${id}`);
    return response.data;
  },

  async calibrateInstrument(id, calibrationData) {
    const response = await api.post(`/instruments/${id}/calibrate`, calibrationData);
    return response.data;
  },

  async getStatistics() {
    const response = await api.get('/instruments/statistics');
    return response.data;
  }
};

// Serviços de resultados
export const resultService = {
  async createResult(resultData) {
    const response = await api.post('/results', resultData);
    return response.data;
  },

  async getAllResults(params = {}) {
    const response = await api.get('/results', { params });
    return response.data;
  },

  async getResultById(id) {
    const response = await api.get(`/results/${id}`);
    return response.data;
  },

  async updateResult(id, data) {
    const response = await api.put(`/results/${id}`, data);
    return response.data;
  },

  async deleteResult(id) {
    const response = await api.delete(`/results/${id}`);
    return response.data;
  },

  async getStatistics() {
    const response = await api.get('/results/statistics');
    return response.data;
  }
};

// Serviços de qualidade
export const qualityService = {
  async createQualityEvent(qualityData) {
    const response = await api.post('/quality/events', qualityData);
    return response.data;
  },

  async getQualityEvents(params = {}) {
    const response = await api.get('/quality/events', { params });
    return response.data;
  },

  async getQualityEventById(id) {
    const response = await api.get(`/quality/events/${id}`);
    return response.data;
  },

  async updateQualityEvent(id, data) {
    const response = await api.put(`/quality/events/${id}`, data);
    return response.data;
  },

  async deleteQualityEvent(id) {
    const response = await api.delete(`/quality/events/${id}`);
    return response.data;
  },

  async getStatistics() {
    const response = await api.get('/quality/statistics');
    return response.data;
  }
};

// Serviços de relatórios
export const reportsService = {
  async createReport(reportData) {
    const response = await api.post('/reports', reportData);
    return response.data;
  },

  async getReports(params = {}) {
    const response = await api.get('/reports', { params });
    return response.data;
  },

  async getReportById(id) {
    const response = await api.get(`/reports/${id}`);
    return response.data;
  },

  async updateReport(id, data) {
    const response = await api.put(`/reports/${id}`, data);
    return response.data;
  },

  async deleteReport(id) {
    const response = await api.delete(`/reports/${id}`);
    return response.data;
  },

  async generateReport(id) {
    const response = await api.post(`/reports/${id}/generate`);
    return response.data;
  },

  async downloadReport(id) {
    const response = await api.get(`/reports/${id}/download`, { responseType: 'blob' });
    return response.data;
  },

  async exportReports(params = {}) {
    const response = await api.get('/reports/export', { params, responseType: 'blob' });
    return response.data;
  },

  async getStatistics() {
    const response = await api.get('/reports/statistics');
    return response.data;
  }
};

// Serviços de auditoria
export const auditService = {
  async getAuditLogs(params = {}) {
    const response = await api.get('/audit/logs', { params });
    return response.data;
  },

  async getAuditLogById(id) {
    const response = await api.get(`/audit/logs/${id}`);
    return response.data;
  },

  async exportAuditLogs(params = {}) {
    const response = await api.get('/audit/export', { params, responseType: 'blob' });
    return response.data;
  },

  async getStatistics() {
    const response = await api.get('/audit/statistics');
    return response.data;
  }
};

// Serviços de configurações
export const settingsService = {
  async getSettings() {
    const response = await api.get('/settings');
    return response.data;
  },

  async updateSettings(section, data) {
    const response = await api.put(`/settings/${section}`, data);
    return response.data;
  },

  async resetSettings(section) {
    const response = await api.post(`/settings/${section}/reset`);
    return response.data;
  },

  async exportSettings() {
    const response = await api.get('/settings/export', { responseType: 'blob' });
    return response.data;
  },

  async importSettings(settingsData) {
    const response = await api.post('/settings/import', settingsData);
    return response.data;
  },

  async getSystemInfo() {
    const response = await api.get('/settings/system-info');
    return response.data;
  }
};

export default api;