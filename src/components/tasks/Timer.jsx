// src/components/tasks/Timer.jsx
import { useState } from 'react';
import { FaPlay, FaPause, FaStop, FaRedo } from 'react-icons/fa';
import { useTimer } from '../../hooks/useTimer';
import Swal from 'sweetalert2';

export const Timer = ({ task, onUpdateActualTime }) => {
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const { seconds, isRunning, isPaused, formatTime, startTimer, pauseTimer, resetTimer, stopTimer } = useTimer(task.actualTime || 0);

  const handleStart = () => {
    startTimer();
    setIsTimerRunning(true);
  };

  const handlePause = () => {
    pauseTimer();
    setIsTimerRunning(false);
  };

  const handleStop = async () => {
    const finalTime = stopTimer();
    setIsTimerRunning(false);
    
    // Confirmar guardado del tiempo
    const result = await Swal.fire({
      title: '¿Guardar tiempo?',
      text: `Tiempo registrado: ${formatTime(finalTime)}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4ade80',
      cancelButtonColor: '#646cff',
      confirmButtonText: '✅ Guardar',
      cancelButtonText: '❌ Descartar'
    });

    if (result.isConfirmed) {
      try {
        await onUpdateActualTime(task.id, finalTime);
        await Swal.fire({
          icon: 'success',
          title: '¡Tiempo guardado!',
          text: `Tiempo registrado: ${formatTime(finalTime)}`,
          timer: 1500,
          showConfirmButton: false
        });
      } catch (err) {
        await Swal.fire({
          icon: 'error',
          title: 'Error al guardar',
          text: err.message,
          confirmButtonColor: '#646cff'
        });
      }
    } else {
      resetTimer();
    }
  };

  const handleReset = () => {
    resetTimer();
    setIsTimerRunning(false);
  };

  return (
    <div style={styles.container}>
      <div style={styles.timerDisplay}>
        <span style={styles.time}>{formatTime(seconds)}</span>
      </div>
      
      <div style={styles.buttons}>
        {!isRunning && !isPaused && (
          <button
            onClick={handleStart}
            style={{ ...styles.button, ...styles.startButton }}
            title="Iniciar cronómetro"
          >
            <FaPlay /> Iniciar
          </button>
        )}
        
        {isRunning && (
          <button
            onClick={handlePause}
            style={{ ...styles.button, ...styles.pauseButton }}
            title="Pausar cronómetro"
          >
            <FaPause /> Pausar
          </button>
        )}
        
        {isPaused && (
          <button
            onClick={handleStart}
            style={{ ...styles.button, ...styles.startButton }}
            title="Reanudar cronómetro"
          >
            <FaPlay /> Reanudar
          </button>
        )}
        
        {(isRunning || isPaused) && (
          <button
            onClick={handleStop}
            style={{ ...styles.button, ...styles.stopButton }}
            title="Detener y guardar tiempo"
          >
            <FaStop /> Guardar
          </button>
        )}
        
        {!isRunning && !isPaused && seconds > 0 && (
          <button
            onClick={handleReset}
            style={{ ...styles.button, ...styles.resetButton }}
            title="Reiniciar cronómetro"
          >
            <FaRedo /> Reiniciar
          </button>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.08)',
    marginTop: '8px',
  },
  timerDisplay: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: 'white',
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '2px',
  },
  buttons: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 12px',
    borderRadius: '6px',
    border: 'none',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    color: 'white',
  },
  startButton: {
    background: 'rgba(74,222,128,0.3)',
    border: '1px solid rgba(74,222,128,0.3)',
    '&:hover': {
      background: 'rgba(74,222,128,0.5)',
    }
  },
  pauseButton: {
    background: 'rgba(251,191,36,0.3)',
    border: '1px solid rgba(251,191,36,0.3)',
    '&:hover': {
      background: 'rgba(251,191,36,0.5)',
    }
  },
  stopButton: {
    background: 'rgba(239,68,68,0.3)',
    border: '1px solid rgba(239,68,68,0.3)',
    '&:hover': {
      background: 'rgba(239,68,68,0.5)',
    }
  },
  resetButton: {
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.1)',
    '&:hover': {
      background: 'rgba(255,255,255,0.2)',
    }
  }
};

// Estilos para hover (React no soporta &:hover en objetos)
// Se aplican con eventos onMouseEnter/onMouseLeave en los botones