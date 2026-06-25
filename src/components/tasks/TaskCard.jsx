// src/components/tasks/TaskCard.jsx
import { FaTrash, FaEdit } from 'react-icons/fa';

// 📌 Capa UI - Solo recibe datos y emite eventos
// NO sabe cómo se elimina, solo emite "onDelete"
export const TaskCard = ({ task, onDelete, onEdit }) => {
    return (
        <div className="task-card" style={{
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '12px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            background: task.completed ? '#f0f0f0' : 'white'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h3 style={{
                        textDecoration: task.completed ? 'line-through' : 'none',
                        margin: 0
                    }}>
                        {task.title}
                    </h3>
                    <p style={{ color: '#666', margin: '8px 0 0 0' }}>
                        {task.description || 'Sin descripción'}
                    </p>
                    <small style={{ color: '#999' }}>
                        Creada: {new Date(task.createdAt).toLocaleDateString()}
                    </small>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                    {/* 🟢 Botón de Editar */}
                    <button
                        onClick={() => onEdit(task)}
                        style={{
                            padding: '8px',
                            background: '#2196F3',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        <FaEdit />
                    </button>

                    {/* 🔴 Botón de Eliminar */}
                    <button
                        onClick={() => onDelete(task.id)}
                        style={{
                            padding: '8px',
                            background: '#f44336',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        <FaTrash />
                    </button>
                </div>
            </div>
        </div>
    );
};