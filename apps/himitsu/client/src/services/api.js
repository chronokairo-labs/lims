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
aio.interceptors.response.use(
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

export default api;