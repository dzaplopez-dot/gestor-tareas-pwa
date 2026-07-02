// src/pages/Register.jsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    
    try {
      await register(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Error al registrarse: ' + err.message);
    }
  };

  return (
    <div className="login-container">
      <div className="glass">
        <h1 className="glass-title">📋 Gestor de Tareas</h1>
        <h2 className="glass-subtitle">Crear Cuenta</h2>
        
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
            placeholder="Contraseña (mínimo 6 caracteres)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="glass-input"
            required
          />
          <input
            type="password"
            placeholder="Confirmar contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="glass-input"
            required
          />
          <button type="submit" className="glass-button primary">
            Registrarse
          </button>
        </form>
        
        <p className="glass-text">
          ¿Ya tienes cuenta? <Link to="/login" className="glass-link">Inicia sesión aquí</Link>
        </p>
      </div>
    </div>
  );
}