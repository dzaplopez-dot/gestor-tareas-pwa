import { useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebaseConfig';
import Swal from 'sweetalert2';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const register = async (email, password) => {
    try {
      setError(null);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await Swal.fire({
        icon: 'success',
        title: '¡Registro exitoso!',
        text: 'Bienvenido a Gestor de Tareas PWA',
        timer: 2000,
        showConfirmButton: false
      });
      return userCredential.user;
    } catch (err) {
      setError(err.message);
      await Swal.fire({
        icon: 'error',
        title: 'Error al registrarse',
        text: err.message,
        confirmButtonColor: '#646cff'
      });
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (err) {
      setError(err.message);
      await Swal.fire({
        icon: 'error',
        title: 'Error al iniciar sesión',
        text: err.message,
        confirmButtonColor: '#646cff'
      });
      throw err;
    }
  };

  const loginWithGoogle = async () => {
    try {
      setError(null);
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      await Swal.fire({
        icon: 'success',
        title: '¡Bienvenido!',
        text: `Has iniciado sesión como ${user.displayName || user.email}`,
        timer: 2000,
        showConfirmButton: false
      });
      
      return user;
    } catch (err) {
      setError(err.message);
      await Swal.fire({
        icon: 'error',
        title: 'Error al iniciar sesión con Google',
        text: err.message,
        confirmButtonColor: '#646cff'
      });
      throw err;
    }
  };

  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
      await Swal.fire({
        icon: 'info',
        title: 'Sesión cerrada',
        text: 'Has cerrado sesión correctamente',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const resetPassword = async (email) => {
    try {
      setError(null);
      await sendPasswordResetEmail(auth, email);
      await Swal.fire({
        icon: 'success',
        title: 'Correo enviado',
        text: 'Revisa tu correo para restablecer tu contraseña',
        confirmButtonColor: '#646cff'
      });
    } catch (err) {
      setError(err.message);
      await Swal.fire({
        icon: 'error',
        title: 'Error al enviar correo',
        text: err.message,
        confirmButtonColor: '#646cff'
      });
      throw err;
    }
  };

  return {
    user,
    loading,
    error,
    register,
    login,
    loginWithGoogle,
    logout,
    resetPassword
  };
}