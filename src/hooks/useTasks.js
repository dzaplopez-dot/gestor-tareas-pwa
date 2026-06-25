import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { db } from '../services/firebaseConfig';
import { 
  collection, 
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where,
  getDocs,
  orderBy
} from 'firebase/firestore';

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Función para cargar tareas
  const loadTasks = async () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('📥 Cargando tareas para usuario:', user.uid);
      
     
const q = query(
  collection(db, 'tareas'),
  where('userId', '==', user.uid),
  orderBy('createdAt', 'desc')
);
      
      const querySnapshot = await getDocs(q);
      const tasksData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      console.log('✅ Tareas cargadas:', tasksData);
      setTasks(tasksData);
      setError(null);
    } catch (err) {
      console.error('❌ Error al cargar tareas:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Cargar tareas al montar y cuando cambia el usuario
  useEffect(() => {
    loadTasks();
  }, [user]);

  // 🔹 Agregar tarea
  const addTask = async (taskData) => {
    if (!user) throw new Error('Usuario no autenticado');
    
    try {
      console.log('➕ Agregando tarea:', taskData);
      
      const newTask = {
        ...taskData,
        userId: user.uid,
        createdAt: new Date().toISOString(),
        completed: false
      };
      
      const docRef = await addDoc(collection(db, 'tareas'), newTask);
      console.log('✅ Tarea agregada con ID:', docRef.id);
      
      // 🔹 Recargar tareas después de agregar
      await loadTasks();
      
      return { id: docRef.id, ...newTask };
    } catch (err) {
      console.error('❌ Error al agregar tarea:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔹 Eliminar tarea
  const deleteTask = async (taskId) => {
    try {
      console.log('🗑️ Eliminando tarea:', taskId);
      await deleteDoc(doc(db, 'tareas', taskId));
      
      // 🔹 Recargar tareas después de eliminar
      await loadTasks();
    } catch (err) {
      console.error('❌ Error al eliminar tarea:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔹 Marcar como completada
  const toggleComplete = async (task) => {
    try {
      console.log('🔄 Actualizando tarea:', task.id);
      await updateDoc(doc(db, 'tareas', task.id), {
        completed: !task.completed,
        updatedAt: new Date().toISOString()
      });
      
      // 🔹 Recargar tareas después de actualizar
      await loadTasks();
    } catch (err) {
      console.error('❌ Error al actualizar tarea:', err);
      setError(err.message);
      throw err;
    }
  };

  return {
    tasks,
    loading,
    error,
    addTask,
    deleteTask,
    toggleComplete,
    loadTasks  // Exportamos para recargar manualmente
  };
}