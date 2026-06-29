// src/components/tasks/TaskCard.jsx
import { useState } from 'react';
import { FaChevronDown, FaChevronUp, FaTrash, FaEdit, FaArchive } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { Timer } from './Timer';
// import { CloudinaryUpload } from './CloudinaryUpload'; // ✅ COMENTADO
import { Comments } from './Comments';

export const TaskCard = ({ 
  task, 
  onDelete, 
  onToggleComplete, 
  onEdit,
  onArchive,
  onRestore,
  onUpdateActualTime,
  onUpdateAttachments,
  onAddComment,
  onDeleteComment
}) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="task-card" style={{
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '12px',
      marginBottom: '12px',
      background: 'rgba(255,255,255,0.05)',
      backdropFilter: 'blur(8px)',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      opacity: task.archived ? 0.6 : 1
    }}>
      {/* Header */}
      <div 
        onClick={toggleExpand}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          background: task.completed ? 'rgba(255,255,255,0.03)' : 'transparent'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = task.completed ? 'rgba(255,255,255,0.03)' : 'transparent';
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          {/* Checkbox */}
          <input
            type="checkbox"
            checked={task.completed || false}
            onChange={(e) => {
              e.stopPropagation();
              onToggleComplete(task);
            }}
            className="glass-checkbox"
            style={{ flexShrink: 0 }}
          />
          
          {/* Título */}
          <span style={{
            fontSize: '16px',
            color: 'white',
            textDecoration: task.completed ? 'line-through' : 'none',
            opacity: task.completed ? 0.6 : 1,
            flex: 1
          }}>
            {task.archived && '📦 '}
            {task.title}
          </span>

          {/* Tiempo estimado */}
          {task.estimatedTime && (
            <span className="glass-text-muted" style={{ 
              fontSize: '12px',
              marginRight: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              ⏱️ {task.estimatedTime}
            </span>
          )}

          {/* Flecha de expandir */}
          <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
            {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
          </span>
        </div>

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          {/* ✏️ Botón Editar - Solo para tareas activas */}
          {!task.archived && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              style={styles.iconButton}
              title="Editar tarea"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#60a5fa';
                e.currentTarget.style.background = 'rgba(96,165,250,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <FaEdit />
            </button>
          )}

          {/* 📦 Botón Archivar - Solo para tareas activas */}
          {!task.archived && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onArchive(task.id);
              }}
              style={styles.iconButton}
              title="Archivar tarea"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#fbbf24';
                e.currentTarget.style.background = 'rgba(251,191,36,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <FaArchive />
            </button>
          )}

          {/* ♻️ Botón Restaurar - Solo para tareas archivadas */}
          {task.archived && onRestore && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRestore(task.id);
              }}
              style={styles.iconButton}
              title="Restaurar tarea"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#4ade80';
                e.currentTarget.style.background = 'rgba(74,222,128,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <FaArchive style={{ transform: 'rotate(180deg)' }} />
            </button>
          )}

          {/* 🗑️ Botón Eliminar - SIEMPRE VISIBLE */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            style={{
              ...styles.iconButton,
              color: task.archived ? '#ef4444' : 'rgba(255,255,255,0.3)',
              opacity: task.archived ? 1 : 0.5,
            }}
            title={task.archived ? 'Eliminar permanentemente' : 'Archiva primero para eliminar'}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.background = task.archived ? 'rgba(239,68,68,0.15)' : 'rgba(239,68,68,0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = task.archived ? '#ef4444' : 'rgba(255,255,255,0.3)';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <FaTrash />
          </button>
        </div>
      </div>

      {/* Cuerpo expandido */}
      {isExpanded && (
        <div style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Estado Archivada */}
            {task.archived && (
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>📦 Estado</span>
                <span style={{ ...styles.detailValue, color: '#fbbf24' }}>
                  Archivada
                </span>
              </div>
            )}

            {/* Descripción */}
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>📝 Descripción</span>
              <span style={task.description ? styles.detailValue : styles.detailEmpty}>
                {task.description || 'Sin descripción'}
              </span>
            </div>

            {/* Tiempo estimado */}
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>⏱️ Tiempo estimado</span>
              <span style={task.estimatedTime ? styles.detailValue : styles.detailEmpty}>
                {task.estimatedTime || 'No especificado'}
              </span>
            </div>

            {/* Tiempo real */}
            {task.actualTime > 0 && (
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>⏱️ Tiempo real</span>
                <span style={styles.detailValue}>
                  {new Date(task.actualTime * 1000).toISOString().substr(11, 8)}
                </span>
              </div>
            )}

            {/* ⏱️ Cronómetro - Solo para tareas activas */}
            {!task.archived && (
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>⏱️ Cronómetro</span>
                <div style={{ flex: 1 }}>
                  <Timer task={task} onUpdateActualTime={onUpdateActualTime} />
                </div>
              </div>
            )}

            {/* 📎 Archivos adjuntos - COMENTADO TEMPORALMENTE */}
            {/* {!task.archived && (
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>📎 Archivos</span>
                <div style={{ flex: 1 }}>
                  <CloudinaryUpload 
                    task={task} 
                    onUpdateAttachments={onUpdateAttachments} 
                  />
                </div>
              </div>
            )} */}

            {/* 💬 Comentarios */}
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>💬 Comentarios</span>
              <div style={{ flex: 1 }}>
                <Comments 
                  task={task}
                  onAddComment={onAddComment}
                  onDeleteComment={onDeleteComment}
                  user={user}
                />
              </div>
            </div>

            {/* ID */}
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>🆔 ID</span>
              <span style={{ ...styles.detailValue, fontSize: '11px', fontFamily: 'monospace' }}>
                {task.id}
              </span>
            </div>

            {/* Fecha de creación */}
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>📅 Creada</span>
              <span style={styles.detailValue}>
                {task.createdAt ? new Date(task.createdAt).toLocaleString() : 'N/A'}
              </span>
            </div>

            {/* Fecha de archivado */}
            {task.archivedAt && (
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>📦 Archivada</span>
                <span style={styles.detailValue}>
                  {new Date(task.archivedAt).toLocaleString()}
                </span>
              </div>
            )}

            {/* Estado */}
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>📊 Estado</span>
              <span style={{
                ...styles.detailValue,
                color: task.completed ? '#4ade80' : '#fbbf24',
                fontWeight: '600'
              }}>
                {task.completed ? '✅ Completada' : '⏳ Pendiente'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 📌 Estilos
const styles = {
  iconButton: {
    background: 'transparent',
    border: 'none',
    color: 'rgba(255,255,255,0.4)',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '6px',
    transition: 'all 0.3s ease',
    fontSize: '14px'
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '4px 0',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
    gap: '16px'
  },
  detailLabel: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
    minWidth: '120px',
    paddingTop: '4px'
  },
  detailValue: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'right',
    wordBreak: 'break-word',
    flex: 1
  },
  detailEmpty: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'right',
    flex: 1
  }
};

// Animación CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);