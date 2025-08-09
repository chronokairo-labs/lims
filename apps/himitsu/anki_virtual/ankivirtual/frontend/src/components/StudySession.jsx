import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import apiService from '../services/apiService'

const StudySession = () => {
  const { themeId } = useParams()
  const [flashcards, setFlashcards] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sessionStats, setSessionStats] = useState({
    reviewed: 0,
    correct: 0,
    total: 0
  })

  useEffect(() => {
    loadFlashcards()
  }, [themeId])

  const loadFlashcards = async () => {
    try {
      if (themeId === 'due') {
        const response = await apiService.getDueFlashcards()
        setFlashcards(response.data.due_flashcards?.map(item => item.flashcard) || [])
      } else {
        const response = await apiService.getFlashcardsByTheme(themeId)
        setFlashcards(response.data)
      }
      setSessionStats(prev => ({ 
        ...prev, 
        total: flashcards.length 
      }))
    } catch (error) {
      console.error('Erro ao carregar flashcards:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async (quality) => {
    const currentFlashcard = flashcards[currentIndex]
    
    try {
      await apiService.createReview({
        flashcard_id: currentFlashcard.id,
        quality: quality
      })

      setSessionStats(prev => ({
        reviewed: prev.reviewed + 1,
        correct: prev.correct + (quality >= 3 ? 1 : 0),
        total: prev.total
      }))

      // Move to next flashcard
      if (currentIndex < flashcards.length - 1) {
        setCurrentIndex(currentIndex + 1)
        setShowAnswer(false)
      } else {
        // Session completed
        alert(`Sessão concluída! Você revisou ${flashcards.length} flashcards.`)
        window.location.href = '/'
      }
    } catch (error) {
      console.error('Erro ao salvar revisão:', error)
    }
  }

  const getQualityButtons = () => [
    { quality: 0, label: '😵 Não lembrei', color: '#dc3545' },
    { quality: 1, label: '😟 Muito difícil', color: '#fd7e14' },
    { quality: 2, label: '😐 Difícil', color: '#ffc107' },
    { quality: 3, label: '🙂 Lembrei bem', color: '#28a745' },
    { quality: 4, label: '😊 Fácil', color: '#20c997' },
    { quality: 5, label: '🤩 Muito fácil', color: '#17a2b8' }
  ]

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p>Carregando flashcards...</p>
      </div>
    )
  }

  if (flashcards.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h2>📚 Nenhum flashcard encontrado</h2>
        <p>Este tema ainda não possui flashcards ou não há revisões pendentes.</p>
        <button 
          className="btn-primary"
          onClick={() => window.location.href = '/generate'}
        >
          Gerar Questões
        </button>
      </div>
    )
  }

  const currentFlashcard = flashcards[currentIndex]

  return (
    <div>
      {/* Progress Bar */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>📊 Progresso da Sessão</h3>
          <span style={{ color: '#666' }}>
            {currentIndex + 1} / {flashcards.length}
          </span>
        </div>
        <div style={{
          width: '100%',
          height: '8px',
          background: '#e9ecef',
          borderRadius: '4px',
          marginTop: '1rem',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${((currentIndex + 1) / flashcards.length) * 100}%`,
            height: '100%',
            background: '#667eea',
            transition: 'width 0.3s ease'
          }} />
        </div>
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginTop: '1rem',
          fontSize: '0.9rem',
          color: '#666'
        }}>
          <span>Revisados: {sessionStats.reviewed}</span>
          <span>Acertos: {sessionStats.correct}</span>
          <span>Total: {sessionStats.total}</span>
        </div>
      </div>

      {/* Flashcard */}
      <div 
        className="flashcard"
        onClick={() => setShowAnswer(true)}
        style={{ 
          minHeight: '400px',
          cursor: showAnswer ? 'default' : 'pointer'
        }}
      >
        <div style={{ marginBottom: '2rem' }}>
          <span style={{ 
            background: '#667eea',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.9rem'
          }}>
            Questão {currentIndex + 1}
          </span>
        </div>

        <h2 style={{ marginBottom: '2rem' }}>
          {showAnswer ? '💡 Resposta' : '❓ Pergunta'}
        </h2>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <p style={{ fontSize: '1.2rem', lineHeight: '1.6' }}>
            {showAnswer ? currentFlashcard.answer : currentFlashcard.question}
          </p>
        </div>

        {!showAnswer && (
          <div style={{ 
            marginTop: '2rem', 
            padding: '1rem', 
            background: '#f8f9fa',
            borderRadius: '8px',
            color: '#666',
            fontSize: '0.9rem'
          }}>
            👆 Clique para ver a resposta
          </div>
        )}
      </div>

      {/* Review Buttons */}
      {showAnswer && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            Como foi sua resposta?
          </h3>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.5rem'
          }}>
            {getQualityButtons().map(({ quality, label, color }) => (
              <button
                key={quality}
                onClick={() => handleReview(quality)}
                style={{
                  background: color,
                  color: 'white',
                  border: 'none',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  transition: 'transform 0.2s ease'
                }}
                onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
                onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            background: '#f8f9fa',
            borderRadius: '8px',
            fontSize: '0.9rem',
            color: '#666',
            textAlign: 'center'
          }}>
            💡 Seja honesto na avaliação - isso ajuda o algoritmo de revisão espaçada
          </div>
        </div>
      )}
    </div>
  )
}

export default StudySession