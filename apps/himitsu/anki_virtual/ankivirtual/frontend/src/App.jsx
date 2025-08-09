import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Home from './components/Home'
import StudySession from './components/StudySession'
import ThemeManager from './components/ThemeManager'
import AIGenerator from './components/AIGenerator'
import apiService from './services/apiService'

function App() {
  const [themes, setThemes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadThemes()
  }, [])

  const loadThemes = async () => {
    try {
      const response = await apiService.getThemes()
      setThemes(response.data)
    } catch (error) {
      console.error('Erro ao carregar temas:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: 'white',
        fontSize: '18px'
      }}>
        Carregando...
      </div>
    )
  }

  return (
    <Router>
      <div className="App">
        <Header />
        <main className="container">
          <Routes>
            <Route 
              path="/" 
              element={<Home themes={themes} />} 
            />
            <Route 
              path="/study/:themeId" 
              element={<StudySession />} 
            />
            <Route 
              path="/themes" 
              element={<ThemeManager themes={themes} onUpdate={loadThemes} />} 
            />
            <Route 
              path="/generate" 
              element={<AIGenerator onGenerated={loadThemes} />} 
            />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App