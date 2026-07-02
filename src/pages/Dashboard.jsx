// src/pages/Dashboard.jsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { ReportExport } from '../components/tasks/ReportExport';
import { TaskCard } from '../components/tasks/TaskCard';
import { EditTaskModal } from '../components/tasks/EditTaskModal';
import { FaArchive, FaSignOutAlt } from 'react-icons/fa';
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
  const [editingTask, setEditingTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  // ---- FUNCIONES ----
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) {
      await Swal.fire({ icon: 'warning', title: 'Campo obligatorio', text: 'El nombre es obligatorio', confirmButtonColor: '#646cff' });
      return;
    }
    try {
      await addTask({ title: newTask, description: newDescription, estimatedTime: newEstimatedTime });
      setNewTask('');
      setNewDescription('');
      setNewEstimatedTime('');
      setError('');
      await Swal.fire({ icon: 'success', title: '¡Tarea creada!', timer: 1500, showConfirmButton: false });
    } catch (err) {
      setError('Error al agregar tarea: ' + err.message);
      await Swal.fire({ icon: 'error', title: 'Error al crear tarea', text: err.message, confirmButtonColor: '#646cff' });
    }
  };

  const handleDelete = async (taskId) => {
    const result = await Swal.fire({
      title: '¿Eliminar permanentemente?',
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
        await Swal.fire({ icon: 'success', title: '¡Eliminada!', timer: 1500, showConfirmButton: false });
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

  const handleEdit = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };
  const handleSaveEdit = async (taskId, updatedData) => {
    await updateTask(taskId, updatedData);
  };

  const handleArchive = async (taskId) => {
    const result = await Swal.fire({
      title: '¿Archivar tarea?',
      text: 'Se moverá al archivo',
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
        await Swal.fire({ icon: 'success', title: '¡Tarea archivada!', timer: 1500, showConfirmButton: false });
      } catch (err) {
        setError('Error al archivar tarea');
      }
    }
  };

  const handleRestore = async (taskId) => {
    const result = await Swal.fire({
      title: '¿Restaurar tarea?',
      text: 'Volverá a la lista activa',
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
        await Swal.fire({ icon: 'success', title: '¡Tarea restaurada!', timer: 1500, showConfirmButton: false });
      } catch (err) {
        setError('Error al restaurar tarea');
      }
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: '¿Cerrar sesión?',
      text: '¿Estás seguro?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#646cff',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar'
    });
    if (result.isConfirmed) await logout();
  };

  // ---- ESTADÍSTICAS ----
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="glass-container fade-in">
      {/* ===== HEADER REORGANIZADO ===== */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h1 className="glass-title" style={{ marginBottom: '4px' }}>📋 Mis Tareas</h1>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {user?.displayName?.[0] || user?.email?.[0] || 'U'}
            </div>
            <span className="glass-subtitle" style={{ margin: 0 }}>
              Hola, {user?.displayName?.split(' ')[0] || user?.email || 'Usuario'}
            </span>
          </div>
        </div>
        <div style={styles.headerRight}>
          <button
            onClick={() => setShowArchived(!showArchived)}
            style={styles.iconButton}
            title={showArchived ? 'Ocultar archivadas' : 'Ver archivadas'}
          >
            <FaArchive size={18} />
            {archivedTasks.length > 0 && (
              <span style={styles.badge}>{archivedTasks.length}</span>
            )}
          </button>
          <ReportExport tasks={tasks} compact />
          <button onClick={handleLogout} style={styles.iconButton} title="Cerrar sesión">
            <FaSignOutAlt size={18} />
          </button>
        </div>
      </div>

      {/* ===== ESTADÍSTICAS ===== */}
      <div style={styles.statsGrid}>
        <div className="glass stat-card" style={{...styles.statCard, borderLeft: '4px solid #646cff'}}>
          <div style={styles.statIcon}>📋</div>
          <span style={styles.statNumber}>{totalTasks}</span>
          <span className="glass-text-muted">Total</span>
        </div>
        <div className="glass stat-card" style={{...styles.statCard, borderLeft: '4px solid #fbbf24'}}>
          <div style={styles.statIcon}>⏳</div>
          <span style={styles.statNumber}>{pendingTasks}</span>
          <span className="glass-text-muted">Pendientes</span>
        </div>
        <div className="glass stat-card" style={{...styles.statCard, borderLeft: '4px solid #4ade80'}}>
          <div style={styles.statIcon}>✅</div>
          <span style={styles.statNumber}>{completedTasks}</span>
          <span className="glass-text-muted">Completadas</span>
        </div>
        <div className="glass stat-card" style={{...styles.statCard, borderLeft: '4px solid #a78bfa'}}>
          <div style={styles.statIcon}>📈</div>
          <span style={styles.statNumber}>{completionRate}%</span>
          <span className="glass-text-muted">Progreso</span>
        </div>
      </div>

      {error && <div className="glass-error">{error}</div>}

      {/* ===== FORMULARIO ===== */}
      <form onSubmit={handleAddTask} style={styles.form}>
        <div style={styles.formRow}>
          <input
            type="text"
            placeholder="📌 ¿Qué tarea vas a hacer?"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="glass-input"
            style={{...styles.input, fontSize: '1rem', padding: '14px 18px'}}
            required
          />
        </div>
        <div style={styles.formRow}>
          <input
            type="text"
            placeholder="📝 Descripción (opcional)"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="glass-input"
            style={styles.input}
          />
          <input
            type="text"
            placeholder="⏱️ Tiempo estimado"
            value={newEstimatedTime}
            onChange={(e) => setNewEstimatedTime(e.target.value)}
            className="glass-input"
            style={styles.input}
          />
          <button type="submit" className="glass-button success" style={styles.addButton}>
            ✨ Agregar
          </button>
        </div>
      </form>

      {/* ===== LISTA DE TAREAS ACTIVAS (FORMATO ACORDEÓN) ===== */}
      {!showArchived && (
        <>
          <h3 className="glass-subtitle" style={{ fontSize: '1rem', marginBottom: '12px' }}>
            📌 Tareas activas ({tasks.length})
          </h3>
          {loading ? (
            <p className="glass-text" style={styles.loading}>Cargando tareas...</p>
          ) : tasks.length === 0 ? (
            <div style={styles.emptyContainer}>
              <p className="glass-text-muted" style={styles.empty}>📭 No tienes tareas activas. ¡Agrega una!</p>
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

      {/* ===== TAREAS ARCHIVADAS ===== */}
      {showArchived && (
        <>
          <h3 className="glass-subtitle" style={{ fontSize: '1rem', marginBottom: '12px' }}>
            📦 Tareas archivadas ({archivedTasks.length})
          </h3>
          {loading ? (
            <p className="glass-text" style={styles.loading}>Cargando tareas archivadas...</p>
          ) : archivedTasks.length === 0 ? (
            <div style={styles.emptyContainer}>
              <p className="glass-text-muted" style={styles.empty}>📭 No hay tareas archivadas</p>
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

      {/* ===== MODAL DE EDICIÓN ===== */}
      <EditTaskModal
        task={editingTask}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveEdit}
      />

      {/* ===== FOOTER ===== */}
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

// ============================================
// ESTILOS (incluye los nuevos)
// ============================================
const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.15)',
    border: '2px solid rgba(255,255,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    flexShrink: 0,
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
  },
  iconButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.7)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontSize: '14px',
    padding: 0,
  },
  badge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    background: '#fbbf24',
    color: '#1a1a2e',
    fontSize: '9px',
    fontWeight: '700',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    padding: '20px 16px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
    cursor: 'default',
    borderRadius: '16px',
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(8px)',
  },
  statIcon: {
    fontSize: '1.8rem',
    marginBottom: '4px',
  },
  statNumber: {
    fontSize: '2.2rem',
    fontWeight: '700',
    color: 'white',
    lineHeight: 1.2,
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
    minWidth: '180px',
    padding: '12px 16px',
    fontSize: '0.95rem',
  },
  addButton: {
    minWidth: '130px',
    padding: '12px 20px',
    fontWeight: '600',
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