import React from 'react'
import { Link } from 'react-router-dom'

const Header = () => {
  return (
    <header style={{
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      padding: '1rem 0',
      marginBottom: '2rem'
    }}>
      <nav className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Link to="/" style={{
          color: 'white',
          textDecoration: 'none',
          fontSize: '1.8rem',
          fontWeight: 'bold'
        }}>
          🧠 AnkiVirtual
        </Link>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            transition: 'background 0.3s ease'
          }}>
            Início
          </Link>
          <Link to="/themes" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            transition: 'background 0.3s ease'
          }}>
            Temas
          </Link>
          <Link to="/generate" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            transition: 'background 0.3s ease'
          }}>
            Gerar IA
          </Link>
        </div>
      </nav>
    </header>
  )
}

export default Header