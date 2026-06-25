// src/pages/Dashboard.jsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { ReportExport } from '../components/tasks/ReportExport';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { tasks, loading, addTask, deleteTask, toggleComplete } = useTasks();
  const [newTask, setNewTask] = useState('');
  const [error, setError] = useState('');

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    
    try {
      await addTask({ title: newTask.trim() });
      setNewTask('');
      setError('');
    } catch (err) {
      setError('Error al agregar tarea: ' + err.message);
    }
  };

  const handleDelete = async (taskId) => {
    if (confirm('¿Estás seguro de eliminar esta tarea?')) {
      try {
        await deleteTask(taskId);
      } catch (err) {
        setError('Error al eliminar tarea');
      }
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      await toggleComplete(task);
    } catch (err) {
      setError('Error al actualizar tarea');
    }
  };

  // 📊 Calcular estadísticas
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="glass-container fade-in">
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 className="glass-title">📋 Mis Tareas</h1>
          <p className="glass-subtitle">Bienvenido, {user?.email}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <ReportExport tasks={tasks} />
          <button onClick={logout} className="glass-button danger">
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* 📊 Panel de Estadísticas */}
      <div style={styles.statsGrid}>
        <div className="glass" style={styles.statCard}>
          <span style={styles.statNumber}>{totalTasks}</span>
          <span className="glass-text-muted">Total</span>
        </div>
        <div className="glass" style={styles.statCard}>
          <span style={styles.statNumber}>{pendingTasks}</span>
          <span className="glass-text-muted">Pendientes</span>
        </div>
        <div className="glass" style={styles.statCard}>
          <span style={styles.statNumber}>{completedTasks}</span>
          <span className="glass-text-muted">Completadas</span>
        </div>
        <div className="glass" style={styles.statCard}>
          <span style={styles.statNumber}>{completionRate}%</span>
          <span className="glass-text-muted">Progreso</span>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {/* Formulario */}
      <form onSubmit={handleAddTask} style={styles.form}>
        <input
          type="text"
          placeholder="¿Qué tarea quieres agregar?"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          className="glass-input"
          style={styles.input}
        />
        <button type="submit" className="glass-button success">
          ➕ Agregar
        </button>
      </form>

      {/* Lista de tareas */}
      {loading ? (
        <p className="glass-text" style={styles.loading}>Cargando tareas...</p>
      ) : tasks.length === 0 ? (
        <p className="glass-text-muted" style={styles.empty}>
          No tienes tareas. ¡Agrega una!
        </p>
      ) : (
        <div>
          {tasks.map((task) => (
            <div 
              key={task.id} 
              className={`task-card ${task.completed ? 'completed' : ''} fade-in`}
            >
              <div style={styles.taskContent}>
                <input
                  type="checkbox"
                  checked={task.completed || false}
                  onChange={() => handleToggleComplete(task)}
                  className="glass-checkbox"
                />
                <span style={{
                  ...styles.taskTitle,
                  textDecoration: task.completed ? 'line-through' : 'none',
                }}>
                  {task.title}
                </span>
                <span className="glass-text-muted" style={styles.taskDate}>
                  {task.createdAt && new Date(task.createdAt).toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={() => handleDelete(task.id)}
                className="glass-button danger"
                style={styles.deleteButton}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={styles.footer}>
        <span className="glass-text-muted">
          {completedTasks} de {totalTasks} tareas completadas
        </span>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    padding: '16px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: 'white',
  },
  form: {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  input: {
    flex: 1,
    minWidth: '200px',
  },
  taskContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  taskTitle: {
    fontSize: '16px',
    color: 'white',
    flex: 1,
  },
  taskDate: {
    fontSize: '12px',
    marginRight: '12px',
  },
  deleteButton: {
    padding: '6px 12px',
    fontSize: '14px',
  },
  loading: {
    textAlign: 'center',
    marginTop: '40px',
  },
  empty: {
    textAlign: 'center',
    marginTop: '40px',
    fontSize: '1.1rem',
  },
  footer: {
    textAlign: 'center',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
  },
  error: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    color: '#fca5a5',
    padding: '10px',
    borderRadius: '8px',
    marginBottom: '12px',
    textAlign: 'center',
  },
};