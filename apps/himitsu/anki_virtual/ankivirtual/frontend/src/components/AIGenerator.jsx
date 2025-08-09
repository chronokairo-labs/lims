import React, { useState, useEffect } from 'react'
import apiService from '../services/apiService'

const AIGenerator = ({ onGenerated }) => {
  const [formData, setFormData] = useState({
    theme: '',
    num_questions: 5,
    difficulty: 'medium'
  })
  const [loading, setLoading] = useState(false)
  const [ollamaStatus, setOllamaStatus] = useState(null)
  const [generatedQuestions, setGeneratedQuestions] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    checkOllamaStatus()
  }, [])

  const checkOllamaStatus = async () => {
    try {
      const response = await apiService.checkOllamaStatus()
      setOllamaStatus(response.data)
    } catch (error) {
      setOllamaStatus({ status: 'disconnected', error: error.message })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setGeneratedQuestions(null)

    try {
      const response = await apiService.generateFlashcards(formData)
      setGeneratedQuestions(response.data)
      if (onGenerated) {
        onGenerated()
      }
    } catch (error) {
      setError('Erro ao gerar questões: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div>
      <div className="card">
        <h1 style={{ marginBottom: '1rem', color: '#333' }}>
          🤖 Gerador de Questões com IA
        </h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          Gere automaticamente questões de concurso usando inteligência artificial local.
        </p>

        {/* Status do Ollama */}
        <div className="card" style={{
          background: ollamaStatus?.status === 'connected' ? '#d4edda' : '#f8d7da',
          borderLeft: `4px solid ${ollamaStatus?.status === 'connected' ? '#28a745' : '#dc3545'}`
        }}>
          <h3 style={{ 
            color: ollamaStatus?.status === 'connected' ? '#155724' : '#721c24',
            marginBottom: '0.5rem' 
          }}>
            Status da IA: {ollamaStatus?.status === 'connected' ? '✅ Conectada' : '❌ Desconectada'}
          </h3>
          <p style={{ 
            color: ollamaStatus?.status === 'connected' ? '#155724' : '#721c24',
            fontSize: '0.9rem'
          }}>
            {ollamaStatus?.status === 'connected' 
              ? 'A IA local está funcionando corretamente.' 
              : 'A IA local não está disponível. Será usado modo de exemplo.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: 'bold',
              color: '#333'
            }}>
              Tema do Concurso:
            </label>
            <input
              type="text"
              name="theme"
              value={formData.theme}
              onChange={handleInputChange}
              placeholder="Ex: Direito Constitucional, Matemática, Português..."
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '16px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Número de Questões:
              </label>
              <select
                name="num_questions"
                value={formData.num_questions}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              >
                <option value={3}>3 questões</option>
                <option value={5}>5 questões</option>
                <option value={10}>10 questões</option>
                <option value={15}>15 questões</option>
              </select>
            </div>

            <div style={{ flex: 1 }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Dificuldade:
              </label>
              <select
                name="difficulty"
                value={formData.difficulty}
                onChange={handleInputChange}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px'
                }}
              >
                <option value="easy">Fácil</option>
                <option value="medium">Médio</option>
                <option value="hard">Difícil</option>
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary"
            disabled={loading || !formData.theme.trim()}
            style={{
              opacity: loading || !formData.theme.trim() ? 0.6 : 1,
              cursor: loading || !formData.theme.trim() ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '🔄 Gerando...' : '🚀 Gerar Questões'}
          </button>
        </form>

        {error && (
          <div className="card" style={{ 
            background: '#f8d7da', 
            borderLeft: '4px solid #dc3545',
            marginTop: '1rem'
          }}>
            <p style={{ color: '#721c24' }}>{error}</p>
          </div>
        )}

        {generatedQuestions && (
          <div className="card" style={{ 
            background: '#d4edda', 
            borderLeft: '4px solid #28a745',
            marginTop: '1rem'
          }}>
            <h3 style={{ color: '#155724', marginBottom: '1rem' }}>
              ✅ Questões Geradas com Sucesso!
            </h3>
            <p style={{ color: '#155724', marginBottom: '1rem' }}>
              {generatedQuestions.questions.length} questões foram criadas e adicionadas ao tema "{formData.theme}".
            </p>
            <button 
              className="btn-primary"
              onClick={() => window.location.href = `/study/${generatedQuestions.theme_id}`}
            >
              Começar a Estudar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AIGenerator