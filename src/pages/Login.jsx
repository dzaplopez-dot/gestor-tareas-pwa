// src/pages/Login.jsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Error al iniciar sesión: ' + err.message);
    }
  };

  return (
    <div className="login-container">
      <div className="glass">
        <h1 className="glass-title">📋 Gestor de Tareas</h1>
        <h2 className="glass-subtitle">Iniciar Sesión</h2>
        
        {error && <div className="glass-error">{error}</div>}
        
        <form className="glass-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="glass-input"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="glass-input"
            required
          />
          <button type="submit" className="glass-button">
            Iniciar Sesión
          </button>
        </form>
        
        <p className="glass-text">
          ¿No tienes cuenta? <Link to="/register" className="glass-link">Regístrate aquí</Link>
        </p>
        <p className="glass-text">
          <Link to="/reset-password" className="glass-link">¿Olvidaste tu contraseña?</Link>
        </p>
      </div>
    </div>
  );
}