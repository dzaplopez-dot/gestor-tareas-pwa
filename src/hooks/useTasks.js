// src/hooks/useTasks.js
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
  orderBy,
  getDoc
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [archivedTasks, setArchivedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Cargar tareas desde Firestore
  const loadTasks = async () => {
    if (!user) {
      setTasks([]);
      setArchivedTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('📥 Cargando tareas...');
      
      const q = query(
        collection(db, 'tareas'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const allTasks = querySnapshot.docs.map(doc => {
        const data = doc.data();
        // ✅ Eliminar el campo id si existe para evitar conflictos
        if (data.id) {
          delete data.id;
        }
        return {
          id: doc.id,  // ✅ ID REAL del documento en Firestore
          ...data
        };
      });
      
      console.log('✅ Tareas cargadas:', allTasks.length);
      
      const active = allTasks.filter(t => !t.archived);
      const archived = allTasks.filter(t => t.archived);
      
      setTasks(active);
      setArchivedTasks(archived);
      setError(null);
    } catch (err) {
      console.error('❌ Error al cargar tareas:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [user]);

  // 🔹 Agregar tarea
  const addTask = async (taskData) => {
    if (!user) throw new Error('Usuario no autenticado');
    
    try {
      const taskUuid = uuidv4();
      console.log('➕ Creando tarea con UUID:', taskUuid);
      
      const newTask = {
        // ❌ NO guardar campo id aquí
        title: taskData.title.trim(),
        description: taskData.description || '',
        estimatedTime: taskData.estimatedTime || '',
        actualTime: 0,
        completed: false,
        archived: false,
        attachments: [],
        comments: [],
        userId: user.uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, 'tareas'), newTask);
      console.log('📝 docRef.id:', docRef.id);
      
      await loadTasks();
      return { id: docRef.id, ...newTask };
    } catch (err) {
      console.error('❌ Error al agregar tarea:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔹 Editar tarea
  const updateTask = async (taskId, updatedData) => {
    try {
      console.log('✏️ Editando tarea con ID:', taskId);
      
      const taskRef = doc(db, 'tareas', taskId);
      await updateDoc(taskRef, {
        title: updatedData.title.trim(),
        description: updatedData.description || '',
        estimatedTime: updatedData.estimatedTime || '',
        updatedAt: new Date().toISOString()
      });
      
      await loadTasks();
      console.log('✅ Tarea editada correctamente');
    } catch (err) {
      console.error('❌ Error al editar tarea:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔹 Archivar tarea (Soft Delete)
  const archiveTask = async (taskId) => {
    try {
      console.log('📦 Archivando tarea con ID:', taskId);
      
      const taskRef = doc(db, 'tareas', taskId);
      await updateDoc(taskRef, {
        archived: true,
        archivedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      await loadTasks();
      console.log('✅ Tarea archivada correctamente');
    } catch (err) {
      console.error('❌ Error al archivar tarea:', err);
      throw err;
    }
  };

  // 🔹 Restaurar tarea archivada
  const restoreTask = async (taskId) => {
    try {
      console.log('♻️ Restaurando tarea con ID:', taskId);
      
      const taskRef = doc(db, 'tareas', taskId);
      await updateDoc(taskRef, {
        archived: false,
        updatedAt: new Date().toISOString()
      });
      
      await loadTasks();
      console.log('✅ Tarea restaurada correctamente');
    } catch (err) {
      console.error('❌ Error al restaurar tarea:', err);
      throw err;
    }
  };

  // 🔹 Eliminar tarea permanentemente
  const deleteTask = async (taskId) => {
    try {
      console.log('🗑️ Eliminando tarea con ID:', taskId);
      await deleteDoc(doc(db, 'tareas', taskId));
      await loadTasks();
      console.log('✅ Tarea eliminada permanentemente');
    } catch (err) {
      console.error('❌ Error al eliminar tarea:', err);
      throw err;
    }
  };

  // 🔹 Marcar/Desmarcar como completada
  const toggleComplete = async (task) => {
    try {
      console.log('🔄 Toggle completado:', task.id);
      
      const taskRef = doc(db, 'tareas', task.id);
      await updateDoc(taskRef, {
        completed: !task.completed,
        updatedAt: new Date().toISOString()
      });
      
      await loadTasks();
      console.log('✅ Estado actualizado correctamente');
    } catch (err) {
      console.error('❌ Error al actualizar tarea:', err);
      throw err;
    }
  };

  // 🔹 Actualizar tiempo real de la tarea
  const updateActualTime = async (taskId, actualTime) => {
    try {
      console.log('⏱️ Actualizando tiempo real:', taskId, actualTime);
      
      const taskRef = doc(db, 'tareas', taskId);
      await updateDoc(taskRef, {
        actualTime: actualTime,
        updatedAt: new Date().toISOString()
      });
      
      await loadTasks();
      console.log('✅ Tiempo real actualizado correctamente');
    } catch (err) {
      console.error('❌ Error al actualizar tiempo real:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔹 Actualizar archivos adjuntos
  const updateAttachments = async (taskId, attachments) => {
    try {
      console.log('📎 Actualizando archivos adjuntos:', taskId, attachments.length);
      
      const taskRef = doc(db, 'tareas', taskId);
      await updateDoc(taskRef, {
        attachments: attachments,
        updatedAt: new Date().toISOString()
      });
      
      await loadTasks();
      console.log('✅ Archivos adjuntos actualizados correctamente');
    } catch (err) {
      console.error('❌ Error al actualizar archivos:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔹 Agregar comentario - CORREGIDO
  const addComment = async (taskId, commentText) => {
    try {
      console.log('💬 Agregando comentario a tarea:', taskId);
      console.log('💬 Usuario:', user?.uid);
      console.log('💬 Texto:', commentText);

      if (!user) {
        console.error('❌ Usuario no autenticado');
        throw new Error('Usuario no autenticado');
      }

      if (!taskId) {
        console.error('❌ ID de tarea no proporcionado');
        throw new Error('ID de tarea no proporcionado');
      }

      // ✅ Verificar que la tarea existe
      const taskRef = doc(db, 'tareas', taskId);
      const taskDoc = await getDoc(taskRef);

      console.log('💬 Documento existe?', taskDoc.exists());

      if (!taskDoc.exists()) {
        console.error('❌ Tarea no encontrada en Firestore:', taskId);
        throw new Error('La tarea no existe o fue eliminada');
      }

      const taskData = taskDoc.data();
      console.log('💬 Datos de la tarea:', taskData);

      const currentComments = taskData.comments || [];
      console.log('💬 Comentarios actuales:', currentComments.length);

      const newComment = {
        id: uuidv4(),
        text: commentText.trim(),
        author: user.displayName || user.email || 'Usuario',
        authorId: user.uid,
        createdAt: new Date().toISOString()
      };

      console.log('💬 Nuevo comentario:', newComment);

      const updatedComments = [...currentComments, newComment];

      // ✅ Actualizar la tarea con el nuevo comentario
      await updateDoc(taskRef, {
        comments: updatedComments,
        updatedAt: new Date().toISOString()
      });

      await loadTasks();
      console.log('✅ Comentario agregado correctamente');
      return newComment;
    } catch (err) {
      console.error('❌ Error al agregar comentario:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔹 Eliminar comentario - CORREGIDO
  const deleteComment = async (taskId, commentId) => {
    try {
      console.log('🗑️ Eliminando comentario:', commentId);
      console.log('🗑️ De la tarea:', taskId);

      if (!taskId) {
        console.error('❌ ID de tarea no proporcionado');
        throw new Error('ID de tarea no proporcionado');
      }

      const taskRef = doc(db, 'tareas', taskId);
      const taskDoc = await getDoc(taskRef);

      if (!taskDoc.exists()) {
        console.error('❌ Tarea no encontrada en Firestore:', taskId);
        throw new Error('La tarea no existe');
      }

      const taskData = taskDoc.data();
      const currentComments = taskData.comments || [];
      
      const updatedComments = currentComments.filter(c => c.id !== commentId);

      await updateDoc(taskRef, {
        comments: updatedComments,
        updatedAt: new Date().toISOString()
      });

      await loadTasks();
      console.log('✅ Comentario eliminado correctamente');
    } catch (err) {
      console.error('❌ Error al eliminar comentario:', err);
      setError(err.message);
      throw err;
    }
  };

  return {
    tasks,
    archivedTasks,
    loading,
    error,
    addTask,
    updateTask,
    archiveTask,
    restoreTask,
    deleteTask,
    toggleComplete,
    updateActualTime,
    updateAttachments,
    addComment,
    deleteComment,
    loadTasks
  };
}