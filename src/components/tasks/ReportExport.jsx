// src/components/tasks/ReportExport.jsx
import { CSVLink } from 'react-csv';
import { FaFileDownload } from 'react-icons/fa';

export const ReportExport = ({ tasks }) => {
  // 📊 Preparar datos para el CSV
  const getCSVData = () => {
    // Cabeceras del reporte
    const headers = [
      { label: 'ID', key: 'id' },
      { label: 'Título', key: 'title' },
      { label: 'Descripción', key: 'description' },
      { label: 'Estado', key: 'status' },
      { label: 'Fecha de Creación', key: 'createdAt' },
      { label: 'Fecha de Actualización', key: 'updatedAt' }
    ];

    // Datos de las tareas
    const data = tasks.map(task => ({
      id: task.id,
      title: task.title || '',
      description: task.description || '',
      status: task.completed ? 'Completada' : 'Pendiente',
      createdAt: task.createdAt ? new Date(task.createdAt).toLocaleString() : '',
      updatedAt: task.updatedAt ? new Date(task.updatedAt).toLocaleString() : ''
    }));

    // Añadir fila de resumen al final
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    data.push({
      id: '---',
      title: '📊 RESUMEN',
      description: '',
      status: '',
      createdAt: '',
      updatedAt: ''
    });

    data.push({
      id: 'Total Tareas',
      title: total.toString(),
      description: '',
      status: '',
      createdAt: '',
      updatedAt: ''
    });

    data.push({
      id: 'Completadas',
      title: completed.toString(),
      description: '',
      status: '',
      createdAt: '',
      updatedAt: ''
    });

    data.push({
      id: 'Pendientes',
      title: pending.toString(),
      description: '',
      status: '',
      createdAt: '',
      updatedAt: ''
    });

    data.push({
      id: 'Progreso',
      title: completionRate + '%',
      description: '',
      status: '',
      createdAt: '',
      updatedAt: ''
    });

    return { headers, data };
  };

  const { headers, data } = getCSVData();

  // 📅 Nombre del archivo con fecha
  const getFileName = () => {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0];
    return `reporte-tareas-${dateStr}.csv`;
  };

  return (
    <CSVLink
      data={data}
      headers={headers}
      filename={getFileName()}
      className="glass-button primary"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 20px',
        textDecoration: 'none'
      }}
    >
      <FaFileDownload /> Exportar a CSV
    </CSVLink>
  );
};