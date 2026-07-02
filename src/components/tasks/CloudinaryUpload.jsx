// src/components/tasks/CloudinaryUpload.jsx
import { useState } from 'react';
import { FaUpload, FaFile, FaTimes, FaImage, FaFilePdf } from 'react-icons/fa';
import { cloudinaryConfig } from '../../services/cloudinaryConfig';
import Swal from 'sweetalert2';

export const CloudinaryUpload = ({ task, onUpdateAttachments }) => {
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState(task.attachments || []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    console.log('📤 Archivo seleccionado:', file.name);
    console.log('🔹 Cloud Name:', cloudinaryConfig.cloudName);
    console.log('🔹 Upload Preset:', cloudinaryConfig.uploadPreset);

    // Validar tipo
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      await Swal.fire({
        icon: 'error',
        title: 'Tipo no válido',
        text: 'Solo imágenes y PDFs',
        confirmButtonColor: '#646cff'
      });
      return;
    }

    // Validar tamaño (5MB)
    if (file.size > 5 * 1024 * 1024) {
      await Swal.fire({
        icon: 'error',
        title: 'Archivo demasiado grande',
        text: 'Máximo 5MB',
        confirmButtonColor: '#646cff'
      });
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', cloudinaryConfig.uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/upload`,
        {
          method: 'POST',
          mode: 'cors',
          body: formData
        }
      );

      const data = await response.json();
      console.log('📥 Respuesta Cloudinary:', data);

      if (data.secure_url) {
        const uploadedFile = {
          url: data.secure_url,
          name: file.name,
          size: file.size,
          type: file.type,
          path: data.public_id,
          uploadedAt: new Date().toISOString()
        };

        const updatedAttachments = [...files, uploadedFile];
        setFiles(updatedAttachments);
        await onUpdateAttachments(task.id, updatedAttachments);

        await Swal.fire({
          icon: 'success',
          title: '¡Archivo subido!',
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        throw new Error(data.error?.message || 'Error al subir archivo');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error al subir archivo',
        text: error.message || 'Intenta de nuevo',
        confirmButtonColor: '#646cff'
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteFile = async (fileIndex) => {
    const result = await Swal.fire({
      title: '¿Eliminar archivo?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#646cff',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      const updatedAttachments = files.filter((_, index) => index !== fileIndex);
      setFiles(updatedAttachments);
      await onUpdateAttachments(task.id, updatedAttachments);

      await Swal.fire({
        icon: 'success',
        title: '¡Archivo eliminado!',
        timer: 1500,
        showConfirmButton: false
      });
    }
  };

  const getFileIcon = (type) => {
    if (type?.startsWith('image/')) return <FaImage />;
    if (type === 'application/pdf') return <FaFilePdf />;
    return <FaFile />;
  };

  return (
    <div style={styles.container}>
      <div style={styles.uploadArea}>
        <label style={styles.uploadButton}>
          <FaUpload /> {uploading ? 'Subiendo...' : 'Subir archivo'}
          <input
            type="file"
            onChange={handleFileUpload}
            disabled={uploading}
            accept=".jpg,.jpeg,.png,.gif,.webp,.pdf"
            style={styles.hiddenInput}
          />
        </label>
      </div>

      {files.length > 0 && (
        <div style={styles.fileList}>
          {files.map((file, index) => (
            <div key={index} style={styles.fileItem}>
              <span style={styles.fileIcon}>{getFileIcon(file.type)}</span>
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.fileName}
              >
                {file.name}
              </a>
              <span style={styles.fileSize}>
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </span>
              <button
                onClick={() => handleDeleteFile(index)}
                style={styles.deleteButton}
              >
                <FaTimes />
              </button>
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
  },
  uploadArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  uploadButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 12px',
    borderRadius: '6px',
    background: 'rgba(99,102,241,0.2)',
    border: '1px solid rgba(99,102,241,0.3)',
    color: 'white',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  hiddenInput: {
    display: 'none',
  },
  fileList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  fileItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 10px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '6px',
    border: '1px solid rgba(255,255,255,0.06)',
  },
  fileIcon: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: '14px',
  },
  fileName: {
    flex: 1,
    color: 'rgba(255,255,255,0.85)',
    fontSize: '13px',
    textDecoration: 'none',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  fileSize: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: '11px',
  },
  deleteButton: {
    background: 'transparent',
    border: 'none',
    color: 'rgba(255,255,255,0.3)',
    cursor: 'pointer',
    padding: '4px 6px',
    borderRadius: '4px',
    transition: 'all 0.3s ease',
    fontSize: '12px',
  },
};