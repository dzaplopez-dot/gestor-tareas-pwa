// src/pages/Dashboard.jsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { ReportExport } from '../components/tasks/ReportExport';
import { TaskCard } from '../components/tasks/TaskCard';
import { EditTaskModal } from '../components/tasks/EditTaskModal';
import Swal from 'sweetalert2';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { 
    tasks, 
    archivedTasks, 
    loading, 
    addTask, 
    updateTask, 
    archiveTask, 
    restoreTask, 
    deleteTask, 
    toggleComplete,
    updateActualTime,
    updateAttachments,
    addComment,
    deleteComment
  } = useTasks();
  
  const [newTask, setNewTask] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newEstimatedTime, setNewEstimatedTime] = useState('');
  const [error, setError] = useState('');
  
  // Estados para el modal de edición
  const [editingTask, setEditingTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Estado para mostrar tareas archivadas
  const [showArchived, setShowArchived] = useState(false);

  // 🔹 Agregar tarea
  const handleAddTask = async (e) => {
    e.preventDefault();
    
    if (!newTask.trim()) {
      await Swal.fire({
        icon: 'warning',
        title: 'Campo obligatorio',
        text: 'El nombre de la tarea es obligatorio',
        confirmButtonColor: '#646cff'
      });
      return;
    }
    
    try {
      await addTask({
        title: newTask,
        description: newDescription,
        estimatedTime: newEstimatedTime
      });
      
      setNewTask('');
      setNewDescription('');
      setNewEstimatedTime('');
      setError('');
      
      await Swal.fire({
        icon: 'success',
        title: '¡Tarea creada!',
        text: 'La tarea se ha agregado correctamente',
        timer: 1500,
        showConfirmButton: false
      });
      
    } catch (err) {
      setError('Error al agregar tarea: ' + err.message);
      await Swal.fire({
        icon: 'error',
        title: 'Error al crear tarea',
        text: err.message,
        confirmButtonColor: '#646cff'
      });
    }
  };

  // 🔹 Eliminar tarea permanentemente
  const handleDelete = async (taskId) => {
    const result = await Swal.fire({
      title: '¿Eliminar tarea permanentemente?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#646cff',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await deleteTask(taskId);
        await Swal.fire({
          icon: 'success',
          title: '¡Eliminada!',
          text: 'La tarea se ha eliminado permanentemente',
          timer: 1500,
          showConfirmButton: false
        });
      } catch (err) {
        setError('Error al eliminar tarea');
      }
    }
  };

  // 🔹 Marcar como completada
  const handleToggleComplete = async (task) => {
    try {
      await toggleComplete(task);
    } catch (err) {
      setError('Error al actualizar tarea');
    }
  };

  // 🔹 Abrir modal de edición
  const handleEdit = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  // 🔹 Cerrar modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  // 🔹 Guardar edición
  const handleSaveEdit = async (taskId, updatedData) => {
    await updateTask(taskId, updatedData);
  };

  // 🔹 Archivar tarea
  const handleArchive = async (taskId) => {
    const result = await Swal.fire({
      title: '¿Archivar tarea?',
      text: 'La tarea se moverá al archivo y podrás restaurarla después',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#fbbf24',
      cancelButtonColor: '#646cff',
      confirmButtonText: 'Sí, archivar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await archiveTask(taskId);
        await Swal.fire({
          icon: 'success',
          title: '¡Tarea archivada!',
          text: 'Puedes verla en la sección de archivadas',
          timer: 1500,
          showConfirmButton: false
        });
      } catch (err) {
        setError('Error al archivar tarea');
      }
    }
  };

  // 🔹 Restaurar tarea
  const handleRestore = async (taskId) => {
    const result = await Swal.fire({
      title: '¿Restaurar tarea?',
      text: 'La tarea volverá a la lista activa',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4ade80',
      cancelButtonColor: '#646cff',
      confirmButtonText: 'Sí, restaurar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await restoreTask(taskId);
        await Swal.fire({
          icon: 'success',
          title: '¡Tarea restaurada!',
          text: 'La tarea ha vuelto a la lista activa',
          timer: 1500,
          showConfirmButton: false
        });
      } catch (err) {
        setError('Error al restaurar tarea');
      }
    }
  };

  // 🔹 Cerrar sesión
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: '¿Estás seguro de que quieres salir?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#646cff',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      await logout();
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
          <p className="glass-subtitle">Bienvenido, {user?.displayName || user?.email}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="glass-button"
            style={{
              background: showArchived ? 'rgba(251,191,36,0.3)' : 'rgba(255,255,255,0.1)'
            }}
          >
            📦 {showArchived ? 'Ocultar' : 'Ver'} Archivadas
            {archivedTasks.length > 0 && (
              <span style={{
                marginLeft: '6px',
                background: 'rgba(251,191,36,0.3)',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '12px'
              }}>
                {archivedTasks.length}
              </span>
            )}
          </button>
          <ReportExport tasks={tasks} />
          <button onClick={handleLogout} className="glass-button danger">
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

      {error && <div className="glass-error">{error}</div>}

      {/* 📝 Formulario para agregar tareas */}
      <form onSubmit={handleAddTask} style={styles.form}>
        <div style={styles.formRow}>
          <input
            type="text"
            placeholder="Nombre de la tarea *"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="glass-input"
            style={styles.input}
            required
          />
        </div>
        
        <div style={styles.formRow}>
          <input
            type="text"
            placeholder="Descripción (opcional)"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="glass-input"
            style={styles.input}
          />
        </div>
        
        <div style={styles.formRow}>
          <input
            type="text"
            placeholder="Tiempo estimado (ej: 30 min, 2 horas)"
            value={newEstimatedTime}
            onChange={(e) => setNewEstimatedTime(e.target.value)}
            className="glass-input"
            style={styles.input}
          />
          <button type="submit" className="glass-button success" style={styles.addButton}>
            ➕ Agregar
          </button>
        </div>
      </form>

      {/* 📋 Lista de tareas activas */}
      {!showArchived && (
        <>
          <h3 className="glass-subtitle" style={{ fontSize: '1rem', marginBottom: '12px' }}>
            📌 Tareas activas ({tasks.length})
          </h3>
          {loading ? (
            <p className="glass-text" style={styles.loading}>Cargando tareas...</p>
          ) : tasks.length === 0 ? (
            <div style={styles.emptyContainer}>
              <p className="glass-text-muted" style={styles.empty}>
                📭 No tienes tareas activas. ¡Agrega una!
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={handleDelete}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEdit}
                onArchive={handleArchive}
                onUpdateActualTime={updateActualTime}
                onUpdateAttachments={updateAttachments}
                onAddComment={addComment}
                onDeleteComment={deleteComment}
              />
            ))
          )}
        </>
      )}

      {/* 📦 Lista de tareas archivadas */}
      {showArchived && (
        <>
          <h3 className="glass-subtitle" style={{ fontSize: '1rem', marginBottom: '12px' }}>
            📦 Tareas archivadas ({archivedTasks.length})
          </h3>
          {loading ? (
            <p className="glass-text" style={styles.loading}>Cargando tareas archivadas...</p>
          ) : archivedTasks.length === 0 ? (
            <div style={styles.emptyContainer}>
              <p className="glass-text-muted" style={styles.empty}>
                📭 No hay tareas archivadas
              </p>
            </div>
          ) : (
            archivedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={handleDelete}
                onToggleComplete={handleToggleComplete}
                onRestore={handleRestore}
                onUpdateActualTime={updateActualTime}
                onUpdateAttachments={updateAttachments}
                onAddComment={addComment}
                onDeleteComment={deleteComment}
              />
            ))
          )}
        </>
      )}

      {/* ✅ Modal de edición */}
      <EditTaskModal
        task={editingTask}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveEdit}
      />

      {/* Footer */}
      {tasks.length > 0 && (
        <div style={styles.footer}>
          <span className="glass-text-muted">
            {completedTasks} de {totalTasks} tareas completadas
          </span>
        </div>
      )}
    </div>
  );
}

// 📌 Estilos - DEFINIDOS AQUÍ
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
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '24px',
  },
  formRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  input: {
    flex: 1,
    minWidth: '200px',
  },
  addButton: {
    minWidth: '120px',
  },
  loading: {
    textAlign: 'center',
    marginTop: '40px',
  },
  emptyContainer: {
    textAlign: 'center',
    marginTop: '40px',
  },
  empty: {
    fontSize: '1.1rem',
  },
  footer: {
    textAlign: 'center',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
  },
};