// src/services/taskService.js
// src/services/taskService.js
import { db } from './firebaseConfig'; // ← Cambia la importación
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

// El resto del código queda igual...

// 📌 Capa de Servicios - Solo se comunica con Firebase
// Cada función tiene UNA sola responsabilidad

// 🔹 Crear tarea
export const createTask = async (userId, taskData) => {
    try {
        const docRef = await addDoc(collection(db, 'tareas'), {
            ...taskData,
            userId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        return { id: docRef.id, ...taskData };
    } catch (error) {
        throw new Error('Error al crear la tarea: ' + error.message);
    }
};

// 🔹 Obtener tareas de un usuario
export const getUserTasks = async (userId) => {
    try {
        const q = query(
            collection(db, 'tareas'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        throw new Error('Error al obtener tareas: ' + error.message);
    }
};

// 🔹 Actualizar tarea
export const updateTask = async (taskId, taskData) => {
    try {
        const taskRef = doc(db, 'tareas', taskId);
        await updateDoc(taskRef, {
            ...taskData,
            updatedAt: new Date().toISOString()
        });
        return { id: taskId, ...taskData };
    } catch (error) {
        throw new Error('Error al actualizar la tarea: ' + error.message);
    }
};

// 🔹 Eliminar tarea
export const deleteTask = async (taskId) => {
    try {
        const taskRef = doc(db, 'tareas', taskId);
        await deleteDoc(taskRef);
        return taskId;
    } catch (error) {
        throw new Error('Error al eliminar la tarea: ' + error.message);
    }
};