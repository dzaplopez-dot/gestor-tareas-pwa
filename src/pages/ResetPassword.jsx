import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';

export default function ResetPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    // 🔹 Validación básica
    if (!email) {
      setError('Por favor, ingresa tu correo electrónico');
      setLoading(false);
      return;
    }

    try {
      await resetPassword(email);
      setMessage('📧 Se ha enviado un enlace de recuperación a tu correo electrónico. Revisa tu bandeja de entrada.');
      setEmail('');
      
      // Redirigir al login después de 4 segundos
      setTimeout(() => {
        navigate('/login');
      }, 4000);
      
    } catch (err) {
      setError('Error al enviar el correo: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="glass">
        <h1 className="glass-title">📋 Gestor de Tareas</h1>
        <h2 className="glass-subtitle">Recuperar Contraseña</h2>
        
        {/* Mensaje de éxito */}
        {message && (
          <div style={styles.successMessage}>
            {message}
          </div>
        )}

        {/* Mensaje de error */}
        {error && (
          <div className="glass-error" style={{ marginBottom: '16px' }}>
            {error}
          </div>
        )}
        
        <form className="glass-form" onSubmit={handleSubmit}>
          <p className="glass-text" style={{ fontSize: '0.95rem', marginBottom: '16px' }}>
            Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
          </p>

          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="glass-input"
            required
            disabled={loading}
          />
          
          <button 
            type="submit" 
            className="glass-button primary"
            disabled={loading}
            style={{
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
          </button>
        </form>
        
        <p className="glass-text">
          ¿Recordaste tu contraseña? <Link to="/login" className="glass-link">Inicia sesión aquí</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  successMessage: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    color: '#86efac',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
    textAlign: 'center',
    border: '1px solid rgba(34, 197, 94, 0.2)',
    fontSize: '0.95rem'
  }
};