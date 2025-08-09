import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import apiService from '../services/apiService'

const Home = ({ themes }) => {
  const [dueFlashcards, setDueFlashcards] = useState([])
  const [stats, setStats] = useState({ totalDue: 0 })

  useEffect(() => {
    loadDueFlashcards()
  }, [])

  const loadDueFlashcards = async () => {
    try {
      const response = await apiService.getDueFlashcards()
      setDueFlashcards(response.data.due_flashcards || [])
      setStats({ totalDue: response.data.total_due || 0 })
    } catch (error) {
      console.error('Erro ao carregar flashcards para revisar:', error)
    }
  }

  return (
    <div>
      <div className="card">
        <h1 style={{ marginBottom: '1rem', color: '#333' }}>
          📚 Bem-vindo ao AnkiVirtual
        </h1>
        <p style={{ color: '#666', fontSize: '1.1rem', lineHeight: '1.6' }}>
          Sistema de flashcards inteligente para concursos públicos com geração automática 
          de questões usando IA local.
        </p>
      </div>

      {stats.totalDue > 0 && (
        <div className="card" style={{ background: '#fff3cd', borderLeft: '4px solid #ffc107' }}>
          <h2 style={{ color: '#856404', marginBottom: '1rem' }}>
            ⏰ Revisões Pendentes
          </h2>
          <p style={{ color: '#856404', marginBottom: '1rem' }}>
            Você tem {stats.totalDue} flashcard{stats.totalDue > 1 ? 's' : ''} para revisar hoje!
          </p>
          <button 
            className="btn-primary"
            onClick={() => window.location.href = '/study/due'}
          >
            Começar Revisão
          </button>
        </div>
      )}

      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', color: '#333' }}>🎯 Seus Temas de Estudo</h2>
        
        {themes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p style={{ color: '#666', marginBottom: '1rem' }}>
              Você ainda não tem nenhum tema de estudo.
            </p>
            <Link to="/generate" className="btn-primary">
              Gerar Questões com IA
            </Link>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem'
          }}>
            {themes.map(theme => (
              <div 
                key={theme.id} 
                className="card"
                style={{ 
                  background: '#f8f9fa',
                  border: '1px solid #dee2e6',
                  transition: 'transform 0.2s ease'
                }}
              >
                <h3 style={{ marginBottom: '0.5rem', color: '#495057' }}>
                  {theme.name}
                </h3>
                <p style={{ 
                  color: '#6c757d', 
                  fontSize: '0.9rem',
                  marginBottom: '1rem',
                  minHeight: '40px'
                }}>
                  {theme.description || 'Sem descrição'}
                </p>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link 
                    to={`/study/${theme.id}`} 
                    className="btn-primary"
                    style={{ flex: 1, textAlign: 'center', textDecoration: 'none' }}
                  >
                    Estudar
                  </Link>
                  <button 
                    className="btn-secondary"
                    onClick={() => window.location.href = `/themes`}
                  >
                    Gerenciar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1rem', color: '#333' }}>🚀 Ações Rápidas</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/generate" className="btn-primary">
            🤖 Gerar Questões com IA
          </Link>
          <Link to="/themes" className="btn-secondary">
            📝 Gerenciar Temas
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Home