import React, { useState } from 'react'
import apiService from '../services/apiService'

const ThemeManager = ({ themes, onUpdate }) => {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newTheme, setNewTheme] = useState({ name: '', description: '' })
  const [loading, setLoading] = useState(false)

  const handleCreateTheme = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await apiService.createTheme(newTheme)
      setNewTheme({ name: '', description: '' })
      setShowCreateForm(false)
      if (onUpdate) {
        onUpdate()
      }
    } catch (error) {
      console.error('Erro ao criar tema:', error)
      alert('Erro ao criar tema: ' + (error.response?.data?.detail || error.message))
    } finally {
      setLoading(false)
    }
  }

  const getFlashcardCount = async (themeId) => {
    try {
      const response = await apiService.getFlashcardsByTheme(themeId)
      return response.data.length
    } catch {
      return 0
    }
  }

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ color: '#333' }}>📝 Gerenciador de Temas</h1>
          <button 
            className="btn-primary"
            onClick={() => setShowCreateForm(!showCreateForm)}
          >
            {showCreateForm ? '❌ Cancelar' : '➕ Novo Tema'}
          </button>
        </div>
        
        <p style={{ color: '#666', marginTop: '0.5rem' }}>
          Gerencie seus temas de estudo e organize seus flashcards.
        </p>
      </div>

      {showCreateForm && (
        <div className="card">
          <h2 style={{ marginBottom: '1rem', color: '#333' }}>Criar Novo Tema</h2>
          
          <form onSubmit={handleCreateTheme}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Nome do Tema:
              </label>
              <input
                type="text"
                value={newTheme.name}
                onChange={(e) => setNewTheme({ ...newTheme, name: e.target.value })}
                placeholder="Ex: Direito Constitucional"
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

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: 'bold',
                color: '#333'
              }}>
                Descrição (opcional):
              </label>
              <textarea
                value={newTheme.description}
                onChange={(e) => setNewTheme({ ...newTheme, description: e.target.value })}
                placeholder="Descrição do tema de estudo..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '16px',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                type="submit" 
                className="btn-primary"
                disabled={loading || !newTheme.name.trim()}
              >
                {loading ? 'Criando...' : 'Criar Tema'}
              </button>
              <button 
                type="button"
                className="btn-secondary"
                onClick={() => setShowCreateForm(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>Seus Temas</h2>

        {themes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: '#666', marginBottom: '1rem' }}>
              Você ainda não criou nenhum tema.
            </p>
            <button 
              className="btn-primary"
              onClick={() => setShowCreateForm(true)}
            >
              Criar Primeiro Tema
            </button>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gap: '1rem'
          }}>
            {themes.map(theme => (
              <ThemeCard 
                key={theme.id} 
                theme={theme} 
                onUpdate={onUpdate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const ThemeCard = ({ theme, onUpdate }) => {
  const [flashcardCount, setFlashcardCount] = useState(null)
  const [loading, setLoading] = useState(false)

  React.useEffect(() => {
    loadFlashcardCount()
  }, [theme.id])

  const loadFlashcardCount = async () => {
    try {
      const response = await apiService.getFlashcardsByTheme(theme.id)
      setFlashcardCount(response.data.length)
    } catch (error) {
      setFlashcardCount(0)
    }
  }

  const handleDelete = async () => {
    if (window.confirm(`Tem certeza que deseja excluir o tema "${theme.name}"? Esta ação não pode ser desfeita.`)) {
      setLoading(true)
      try {
        // Note: You'll need to implement deleteTheme in the backend
        alert('Funcionalidade de exclusão será implementada em breve.')
      } catch (error) {
        alert('Erro ao excluir tema: ' + error.message)
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div style={{
      background: '#f8f9fa',
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      padding: '1.5rem',
      transition: 'transform 0.2s ease'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ marginBottom: '0.5rem', color: '#495057' }}>
            {theme.name}
          </h3>
          <p style={{ 
            color: '#6c757d', 
            fontSize: '0.9rem',
            marginBottom: '1rem'
          }}>
            {theme.description || 'Sem descrição'}
          </p>
          
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <span style={{ 
              color: '#666', 
              fontSize: '0.9rem',
              background: '#fff',
              padding: '4px 8px',
              borderRadius: '4px',
              border: '1px solid #dee2e6'
            }}>
              📚 {flashcardCount !== null ? flashcardCount : '...'} flashcards
            </span>
            <span style={{ 
              color: '#666', 
              fontSize: '0.9rem' 
            }}>
              📅 {new Date(theme.created_at).toLocaleDateString('pt-BR')}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button 
          className="btn-primary"
          onClick={() => window.location.href = `/study/${theme.id}`}
          style={{ fontSize: '0.9rem' }}
        >
          📖 Estudar
        </button>
        <button 
          className="btn-secondary"
          onClick={() => window.location.href = `/generate?theme=${encodeURIComponent(theme.name)}`}
          style={{ fontSize: '0.9rem' }}
        >
          🤖 Gerar Mais
        </button>
        <button 
          className="btn-secondary"
          onClick={handleDelete}
          disabled={loading}
          style={{ 
            fontSize: '0.9rem',
            color: '#dc3545',
            borderColor: '#dc3545'
          }}
        >
          {loading ? '...' : '🗑️ Excluir'}
        </button>
      </div>
    </div>
  )
}

export default ThemeManager