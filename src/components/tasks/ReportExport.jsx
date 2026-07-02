// src/components/tasks/ReportExport.jsx
import { CSVLink } from 'react-csv';
import { FaFileDownload, FaFilePdf, FaFileExcel } from 'react-icons/fa';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const ReportExport = ({ tasks, compact = false }) => {
  // ============================================
  // 1. FUNCIONES AUXILIARES
  // ============================================
  const formatTime = (seconds) => {
    if (!seconds || seconds < 0) return '00:00:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // ============================================
  // 2. OBTENER DATOS DEL REPORTE
  // ============================================
  const getReportData = () => {
    const data = tasks.map(task => ({
      id: task.id,
      title: task.title || '',
      description: task.description || '',
      status: task.completed ? 'Completada' : 'Pendiente',
      estimatedTime: task.estimatedTime || '',
      actualTime: task.actualTime ? formatTime(task.actualTime) : '',
      createdAt: task.createdAt ? new Date(task.createdAt).toLocaleString() : '',
      updatedAt: task.updatedAt ? new Date(task.updatedAt).toLocaleString() : ''
    }));

    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const totalActualTime = tasks.reduce((sum, t) => sum + (t.actualTime || 0), 0);

    return {
      data,
      summary: {
        total,
        completed,
        pending,
        completionRate,
        totalActualTime: formatTime(totalActualTime)
      }
    };
  };

  // ============================================
  // 3. GENERAR PDF
  // ============================================
  const generatePDF = () => {
    const { data, summary } = getReportData();
    const doc = new jsPDF('landscape', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('📊 Reporte de Tareas', 14, 20);
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 14, 28);
    doc.setFontSize(12);
    const summaryY = 38;
    doc.text(`Total: ${summary.total} | Completadas: ${summary.completed} | Pendientes: ${summary.pending} | Progreso: ${summary.completionRate}%`, 14, summaryY);
    doc.text(`Tiempo real total: ${summary.totalActualTime}`, 14, summaryY + 8);

    const tableData = data.map(task => [
      task.id.substring(0, 8),
      task.title,
      task.status,
      task.estimatedTime,
      task.actualTime,
      task.createdAt
    ]);
    autoTable(doc, {
      head: [['ID', 'Título', 'Estado', 'Tiempo Estimado', 'Tiempo Real', 'Creada']],
      body: tableData,
      startY: 50,
      theme: 'grid',
      styles: { fontSize: 7, cellPadding: 2 },
      headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontSize: 8 },
      alternateRowStyles: { fillColor: [240, 240, 250] }
    });
    doc.save(`reporte-tareas-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // ============================================
  // 4. GENERAR EXCEL
  // ============================================
  const generateExcel = () => {
    const { data, summary } = getReportData();
    const excelData = [
      ['📊 REPORTE DE TAREAS'],
      [],
      ['Resumen'],
      ['Total', summary.total],
      ['Completadas', summary.completed],
      ['Pendientes', summary.pending],
      ['Progreso', summary.completionRate + '%'],
      ['Tiempo real total', summary.totalActualTime],
      [],
      ['Detalle de Tareas'],
      ['ID', 'Título', 'Estado', 'Tiempo Estimado', 'Tiempo Real', 'Creada']
    ];
    data.forEach(task => {
      excelData.push([
        task.id,
        task.title,
        task.status,
        task.estimatedTime,
        task.actualTime,
        task.createdAt
      ]);
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(excelData);
    XLSX.utils.book_append_sheet(wb, ws, 'Tareas');
    XLSX.writeFile(wb, `reporte-tareas-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // ============================================
  // 5. OBTENER DATOS PARA CSV
  // ============================================
  const getCSVData = () => {
    const { data, summary } = getReportData();
    const headers = [
      { label: 'ID', key: 'id' },
      { label: 'Título', key: 'title' },
      { label: 'Estado', key: 'status' },
      { label: 'Tiempo Estimado', key: 'estimatedTime' },
      { label: 'Tiempo Real', key: 'actualTime' },
      { label: 'Creada', key: 'createdAt' }
    ];
    const csvData = [...data];
    csvData.push({ id: '---', title: '📊 RESUMEN', status: '', estimatedTime: '', actualTime: '', createdAt: '' });
    csvData.push({ id: 'Total Tareas', title: summary.total.toString(), status: '', estimatedTime: '', actualTime: '', createdAt: '' });
    csvData.push({ id: 'Completadas', title: summary.completed.toString(), status: '', estimatedTime: '', actualTime: '', createdAt: '' });
    csvData.push({ id: 'Pendientes', title: summary.pending.toString(), status: '', estimatedTime: '', actualTime: '', createdAt: '' });
    csvData.push({ id: 'Progreso', title: summary.completionRate + '%', status: '', estimatedTime: '', actualTime: '', createdAt: '' });
    return { headers, data: csvData };
  };

  // ============================================
  // 6. RENDERIZADO
  // ============================================
  const { headers, data } = getCSVData();

  if (tasks.length === 0) {
    return (
      <span style={compact ? styles.iconButtonDisabled : styles.disabledText}>
        <FaFileDownload size={18} />
      </span>
    );
  }

  // --- MODO COMPACTO (solo íconos) ---
  if (compact) {
    return (
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
        <CSVLink
          data={data}
          headers={headers}
          filename={`reporte-tareas-${new Date().toISOString().split('T')[0]}.csv`}
          style={styles.iconButton}
          title="Exportar CSV"
        >
          <FaFileDownload size={18} />
        </CSVLink>
        <button onClick={generateExcel} style={styles.iconButton} title="Exportar Excel">
          <FaFileExcel size={18} />
        </button>
        <button onClick={generatePDF} style={styles.iconButton} title="Exportar PDF">
          <FaFilePdf size={18} />
        </button>
      </div>
    );
  }

  // --- MODO NORMAL (con texto) ---
  return (
    <div style={styles.container}>
      <CSVLink
        data={data}
        headers={headers}
        filename={`reporte-tareas-${new Date().toISOString().split('T')[0]}.csv`}
        style={{ ...styles.button, background: 'rgba(99,102,241,0.25)' }}
      >
        <FaFileDownload /> CSV
      </CSVLink>
      <button onClick={generateExcel} style={{ ...styles.button, background: 'rgba(34,197,94,0.25)' }}>
        <FaFileExcel /> Excel
      </button>
      <button onClick={generatePDF} style={{ ...styles.button, background: 'rgba(239,68,68,0.25)' }}>
        <FaFilePdf /> PDF
      </button>
    </div>
  );
};

// ============================================
// 7. ESTILOS
// ============================================
const styles = {
  container: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  button: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 18px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'white',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    backdropFilter: 'blur(4px)',
  },
  iconButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.7)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textDecoration: 'none',
    fontSize: '14px',
  },
  iconButtonDisabled: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.05)',
    color: 'rgba(255,255,255,0.25)',
    cursor: 'not-allowed',
    fontSize: '14px',
  },
  disabledText: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: '13px',
  },
};