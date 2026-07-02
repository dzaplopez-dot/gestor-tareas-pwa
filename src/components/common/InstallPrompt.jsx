// src/components/common/InstallPrompt.jsx
import { useState, useEffect } from 'react';
import { FaDownload } from 'react-icons/fa';

export const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstall, setShowInstall] = useState(true); // ✅ Siempre visible para pruebas

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === 'accepted') {
        setShowInstall(false);
      }
    } else {
      alert('La instalación solo está disponible en modo producción o con HTTPS');
    }
  };

  if (!showInstall) return null;

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <span style={styles.text}>📱 Instalar app</span>
        <button onClick={handleInstall} style={styles.button}>
          <FaDownload /> Instalar
        </button>
        <button onClick={() => setShowInstall(false)} style={styles.closeButton}>
          ✕
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: 'fixed',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 1000,
    background: 'rgba(30,30,50,0.95)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    padding: '12px 20px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
    maxWidth: '90%'
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  text: {
    color: 'white',
    fontSize: '14px',
    fontWeight: '500'
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 16px',
    borderRadius: '8px',
    background: 'rgba(99,102,241,0.3)',
    border: '1px solid rgba(99,102,241,0.3)',
    color: 'white',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    color: 'rgba(255,255,255,0.3)',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '4px 8px'
  }
};