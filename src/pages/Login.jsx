import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loginWithGoogle } = useAuth();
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

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError('Error al iniciar sesión con Google');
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
          <button type="submit" className="glass-button primary">
            Iniciar Sesión
          </button>
        </form>

        <div style={{ margin: '12px 0', textAlign: 'center' }}>
          <span className="glass-text-muted">o</span>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="glass-button"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            background: 'rgba(255, 255, 255, 0.15)',
            width: '100%'
          }}
        >
          <FaGoogle style={{ fontSize: '20px' }} />
          Continuar con Google
        </button>
        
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