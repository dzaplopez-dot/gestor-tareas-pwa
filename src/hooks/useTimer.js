// src/hooks/useTimer.js
import { useState, useEffect, useRef } from 'react';

export function useTimer(initialTime = 0) {
  const [seconds, setSeconds] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const elapsedTimeRef = useRef(initialTime);

  // Formatear tiempo a HH:MM:SS
  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Iniciar cronómetro
  const startTimer = () => {
    if (!isRunning && !isPaused) {
      // Iniciar desde cero
      setSeconds(0);
      elapsedTimeRef.current = 0;
      startTimeRef.current = Date.now();
      setIsRunning(true);
      setIsPaused(false);
    } else if (isPaused) {
      // Reanudar desde pausa
      startTimeRef.current = Date.now() - elapsedTimeRef.current * 1000;
      setIsPaused(false);
      setIsRunning(true);
    }
  };

  // Pausar cronómetro
  const pauseTimer = () => {
    if (isRunning) {
      setIsRunning(false);
      setIsPaused(true);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      elapsedTimeRef.current = seconds;
    }
  };

  // Reiniciar cronómetro
  const resetTimer = () => {
    setIsRunning(false);
    setIsPaused(false);
    setSeconds(0);
    elapsedTimeRef.current = 0;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Detener y obtener tiempo final
  const stopTimer = () => {
    const finalTime = seconds;
    setIsRunning(false);
    setIsPaused(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return finalTime;
  };

  // Efecto para actualizar el tiempo
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = (now - startTimeRef.current) / 1000;
        setSeconds(elapsed);
      }, 100);
    } else if (!isRunning && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  return {
    seconds,
    isRunning,
    isPaused,
    formatTime,
    startTimer,
    pauseTimer,
    resetTimer,
    stopTimer,
    getTime: () => seconds,
    getFormattedTime: () => formatTime(seconds)
  };
}