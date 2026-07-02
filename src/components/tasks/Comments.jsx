// src/components/tasks/Comments.jsx
import { useState } from 'react';
import { FaPaperPlane, FaTrash, FaUser } from 'react-icons/fa';
import Swal from 'sweetalert2';

export const Comments = ({ task, onAddComment, onDeleteComment, user }) => {
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🔍 LOGS DE DEPURACIÓN
  console.log('📝 Comments - Componente renderizado');
  console.log('📝 Comments - Task recibido:', task);
  console.log('📝 Comments - Task ID:', task?.id);
  console.log('📝 Comments - Task ID tipo:', typeof task?.id);
  console.log('📝 Comments - Task completo:', JSON.stringify(task, null, 2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('📝 handleSubmit - Iniciando');
    console.log('📝 handleSubmit - Task ID:', task?.id);
    console.log('📝 handleSubmit - Texto:', newComment);
    
    if (!newComment.trim()) {
      await Swal.fire({
        icon: 'warning',
        title: 'Comentario vacío',
        text: 'Escribe algo antes de enviar',
        confirmButtonColor: '#646cff'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      console.log('📝 handleSubmit - Llamando a onAddComment con ID:', task.id);
      await onAddComment(task.id, newComment);
      console.log('✅ handleSubmit - Comentario enviado correctamente');
      setNewComment('');
    } catch (error) {
      console.error('❌ handleSubmit - Error al enviar comentario:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    console.log('📝 handleDelete - Eliminando comentario:', commentId);
    console.log('📝 handleDelete - Task ID:', task?.id);
    
    const result = await Swal.fire({
      title: '¿Eliminar comentario?',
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
        await onDeleteComment(task.id, commentId);
        console.log('✅ Comentario eliminado correctamente');
      } catch (error) {
        console.error('❌ Error al eliminar comentario:', error);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const comments = task?.comments || [];

  console.log('📝 Comments - Comentarios actuales:', comments.length);

  return (
    <div style={styles.container}>
      {/* Formulario de nuevo comentario */}
      {!task?.archived && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="Escribe un comentario..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="glass-input"
            style={styles.input}
            disabled={isSubmitting}
          />
          <button
            type="submit"
            style={styles.sendButton}
            disabled={isSubmitting}
          >
            <FaPaperPlane /> {isSubmitting ? 'Enviando...' : 'Enviar'}
          </button>
        </form>
      )}

      {/* Lista de comentarios */}
      {comments.length === 0 ? (
        <p style={styles.emptyText}>Sin comentarios aún</p>
      ) : (
        <div style={styles.commentsList}>
          {comments.map((comment) => (
            <div key={comment.id} style={styles.commentItem}>
              <div style={styles.commentHeader}>
                <div style={styles.userInfo}>
                  <FaUser style={styles.userIcon} />
                  <span style={styles.author}>{comment.author}</span>
                  <span style={styles.date}>{formatDate(comment.createdAt)}</span>
                </div>
                {(comment.authorId === user?.uid || !comment.authorId) && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    style={styles.deleteButton}
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
              <p style={styles.commentText}>{comment.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%',
    marginTop: '4px',
  },
  form: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: '8px 12px',
    fontSize: '13px',
    borderRadius: '6px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'white',
    outline: 'none',
  },
  sendButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '8px 16px',
    borderRadius: '6px',
    background: 'rgba(99,102,241,0.3)',
    border: '1px solid rgba(99,102,241,0.3)',
    color: 'white',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    whiteSpace: 'nowrap',
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    maxHeight: '150px',
    overflowY: 'auto',
  },
  commentItem: {
    display: 'flex',
    flexDirection: 'column',
    padding: '8px 12px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '6px',
    border: '1px solid rgba(255,255,255,0.05)',
  },
  commentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  userIcon: {
    fontSize: '11px',
    color: 'rgba(255,255,255,0.4)',
  },
  author: {
    fontSize: '12px',
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  date: {
    fontSize: '10px',
    color: 'rgba(255,255,255,0.3)',
  },
  commentText: {
    fontSize: '13px',
    color: 'rgba(255,255,255,0.85)',
    margin: 0,
    paddingLeft: '24px',
    wordBreak: 'break-word',
  },
  deleteButton: {
    background: 'transparent',
    border: 'none',
    color: 'rgba(255,255,255,0.2)',
    cursor: 'pointer',
    padding: '4px 6px',
    borderRadius: '4px',
    transition: 'all 0.3s ease',
    fontSize: '11px',
  },
  emptyText: {
    fontSize: '12px',
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'center',
    padding: '8px 0',
    fontStyle: 'italic',
  },
};