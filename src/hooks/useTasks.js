// src/hooks/useTasks.js
import { useState, useEffect } from 'react';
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
    onSnapshot
} from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from './useAuth';

export function useTasks() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 🔹 Cargar tareas del usuario (con tiempo real)
    useEffect(() => {
        if (!user) {
            setTasks([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        const q = query(
            collection(db, 'tareas'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );

        // Escuchar cambios en tiempo real
        const unsubscribe = onSnapshot(q,
            (snapshot) => {
                const tasksData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setTasks(tasksData);
                setLoading(false);
                setError(null);
            },
            (err) => {
                setError(err.message);
                setLoading(false);
            }
        );

        return unsubscribe;
    }, [user]);

    // 🔹 Agregar tarea
    const addTask = async (taskData) => {
        if (!user) throw new Error('Usuario no autenticado');

        try {
            const newTask = {
                ...taskData,
                userId: user.uid,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                completed: false
            };

            const docRef = await addDoc(collection(db, 'tareas'), newTask);
            return { id: docRef.id, ...newTask };
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    // 🔹 Actualizar tarea
    const updateTask = async (taskId, taskData) => {
        try {
            const taskRef = doc(db, 'tareas', taskId);
            const updatedData = {
                ...taskData,
                updatedAt: new Date().toISOString()
            };
            await updateDoc(taskRef, updatedData);
            return { id: taskId, ...updatedData };
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    // 🔹 Eliminar tarea
    const deleteTask = async (taskId) => {
        try {
            const taskRef = doc(db, 'tareas', taskId);
            await deleteDoc(taskRef);
            return taskId;
        } catch (err) {
            setError(err.message);
            throw err;
        }
    };

    // 🔹 Marcar tarea como completada
    const toggleComplete = async (task) => {
        return await updateTask(task.id, {
            ...task,
            completed: !task.completed
        });
    };

    return {
        tasks,
        loading,
        error,
        addTask,
        updateTask,
        deleteTask,
        toggleComplete
    };
}