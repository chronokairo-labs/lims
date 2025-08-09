import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

const apiService = {
  // Themes
  getThemes: () => apiClient.get('/flashcards/themes/'),
  createTheme: (theme) => apiClient.post('/flashcards/themes/', theme),

  // Flashcards
  getFlashcardsByTheme: (themeId) => apiClient.get(`/flashcards/themes/${themeId}/flashcards`),
  createFlashcard: (flashcard) => apiClient.post('/flashcards/', flashcard),
  getFlashcard: (id) => apiClient.get(`/flashcards/${id}`),
  deleteFlashcard: (id) => apiClient.delete(`/flashcards/${id}`),

  // AI Generation
  generateFlashcards: (request) => apiClient.post('/ai/generate', request),
  checkOllamaStatus: () => apiClient.get('/ai/ollama-status'),

  // Reviews
  createReview: (review) => apiClient.post('/reviews/', review),
  getDueFlashcards: () => apiClient.get('/reviews/due'),
  getFlashcardStats: (id) => apiClient.get(`/reviews/stats/${id}`),
}

export default apiService