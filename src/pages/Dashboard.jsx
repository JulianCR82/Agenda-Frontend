import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { cursosService } from '../api/cursos.service';
import { CourseCard } from '../components/CourseCard';

export const Cursos = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarModalConfirmacion, setMostrarModalConfirmacion] = useState(false);
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);

  const [formData, setFormData] = useState({
    nombre: '',
    codigo: '',
    descripcion: '',
    color: '#6366f1',
    fechaInicio: '',
    fechaFin: ''
  });

  const isEstudiante = usuario?.rol === 'estudiante';
  const isDocente = usuario?.rol === 'docente';

  useEffect(() => {
    cargarCursos();
  }, []);

  const cargarCursos = async () => {
    try {
      setLoading(true);
      let data;
      
      if (isEstudiante) {
        data = await cursosService.listarCursosDisponibles(50, 0);
        setCursos(data.cursos || []);
      } else if (isDocente) {
        data = await cursosService.obtenerMisCursos();
        setCursos(data || []);
      }
    } catch (error) {
      console.error('Error al cargar cursos:', error);
      mostrarMensaje('Error al cargar los cursos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const buscarCursos = async () => {
    if (!searchQuery.trim()) {
      cargarCursos();
      return;
    }

    try {
      setSearching(true);
      const data = await cursosService.buscarCursos(searchQuery);
      setCursos(data.cursos || []);
      
      if (data.cursos.length === 0) {
        mostrarMensaje('No se encontraron cursos con ese criterio', 'info');
      }
    } catch (error) {
      console.error('Error al buscar cursos:', error);
      mostrarMensaje('Error al buscar cursos', 'error');
    } finally {
      setSearching(false);
    }
  };

  const handleSolicitarUnion = (curso, e) => {
    if (e) {
      e.stopPropagation(); // Evitar que navegue al detalle
    }
    setCursoSeleccionado(curso);
    setMostrarModalConfirmacion(true);
  };

  const confirmarSolicitud = async () => {
    if (!cursoSeleccionado) return;

    try {
      const response = await cursosService.solicitarUnion(cursoSeleccionado._id);
      mostrarMensaje(
        response.message || `Solicitud enviada al curso "${cursoSeleccionado.nombre}". El docente la revisará pronto.`,
        'success'
      );
      setMostrarModalConfirmacion(false);
      setCursoSeleccionado(null);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Error al enviar la solicitud';
      mostrarMensaje(errorMsg, 'error');
      setMostrarModalConfirmacion(false);
      setCursoSeleccionado(null);
    }
  };

  const cancelarSolicitud = () => {
    setMostrarModalConfirmacion(false);
    setCursoSeleccionado(null);
  };

  const handleCrearCurso = async (e) => {
    e.preventDefault();

    if (formData.fechaInicio && formData.fechaFin) {
      if (new Date(formData.fechaInicio) >= new Date(formData.fechaFin)) {
        mostrarMensaje('La fecha de inicio debe ser anterior a la fecha de fin', 'error');
        return;
      }
    }

    try {
      await cursosService.crearCurso(formData);
      mostrarMensaje('Curso creado correctamente', 'success');
      resetFormulario();
      cargarCursos();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Error al crear el curso';
      mostrarMensaje(errorMsg, 'error');
    }
  };

  const resetFormulario = () => {
    setFormData({
      nombre: '',
      codigo: '',
      descripcion: '',
      color: '#6366f1',
      fechaInicio: '',
      fechaFin: ''
    });
    setMostrarFormulario(false);
  };

  const handleVerCurso = (cursoId) => {
    navigate(`/cursos/${cursoId}`);
  };

  const mostrarMensaje = (texto, tipo) => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 5000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      buscarCursos();
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loader}>Cargando cursos...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button 
          onClick={() => navigate('/dashboard')}
          style={styles.backButton}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
        >
          ← Volver al Dashboard
        </button>

        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.title}>
              {isEstudiante ? '📚 Catálogo de Cursos' : '📚 Mis Cursos'}
            </h1>
            <p style={styles.subtitle}>
              {isEstudiante 
                ? 'Explora y únete a los cursos disponibles'
                : 'Gestiona tus cursos y estudiantes'}
            </p>
          </div>

          {isDocente && (
            <button 
              onClick={() => setMostrarFormulario(true)}
              style={styles.createButton}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#4f46e5'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#6366f1'}
            >
              + Crear Curso
            </button>
          )}
        </div>
      </div>

      {/* Mensaje de alerta */}
      {mensaje.texto && (
        <div style={{
          ...styles.alert,
          backgroundColor: mensaje.tipo === 'success' ? '#d1fae5' : mensaje.tipo === 'error' ? '#fee2e2' : '#dbeafe',
          color: mensaje.tipo === 'success' ? '#065f46' : mensaje.tipo === 'error' ? '#991b1b' : '#1e40af',
        }}>
          {mensaje.tipo === 'success' && '✅ '}
          {mensaje.tipo === 'error' && '⚠️ '}
          {mensaje.tipo === 'info' && 'ℹ️ '}
          {mensaje.texto}
        </div>
      )}

      {/* Modal de confirmación para solicitar unión */}
      {mostrarModalConfirmacion && cursoSeleccionado && (
        <div style={styles.modalOverlay} onClick={cancelarSolicitud}>
          <div style={styles.modalConfirmacion} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Confirmar Solicitud</h2>
              <button onClick={cancelarSolicitud} style={styles.closeButton}>✕</button>
            </div>
            
            <div style={styles.modalContent}>
              <div style={styles.modalIcon}>📚</div>
              <p style={styles.modalText}>
                ¿Deseas solicitar unirte al curso <strong>"{cursoSeleccionado.nombre}"</strong>?
              </p>
              <p style={styles.modalSubtext}>
                El docente <strong>{cursoSeleccionado.docente?.nombre}</strong> recibirá tu solicitud y podrá aceptarla o rechazarla.
              </p>
            </div>

            <div style={styles.modalActions}>
              <button 
                onClick={cancelarSolicitud}
                style={styles.buttonCancel}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
              >
                Cancelar
              </button>
              <button 
                onClick={confirmarSolicitud}
                style={styles.buttonConfirm}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#4f46e5'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#6366f1'}
              >
                Enviar Solicitud
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra de búsqueda (solo para estudiantes) */}
      {isEstudiante && (
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Buscar cursos por nombre o código..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            style={styles.searchInput}
          />
          <button 
            onClick={buscarCursos}
            disabled={searching}
            style={styles.searchButton}
            onMouseEnter={(e) => !searching && (e.target.style.backgroundColor = '#4f46e5')}
            onMouseLeave={(e) => !searching && (e.target.style.backgroundColor = '#6366f1')}
          >
            {searching ? 'Buscando...' : '🔍 Buscar'}
          </button>
          {searchQuery && (
            <button 
              onClick={() => {
                setSearchQuery('');
                cargarCursos();
              }}
              style={styles.clearButton}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
            >
              Limpiar
            </button>
          )}
        </div>
      )}

      {/* Modal de crear curso */}
      {mostrarFormulario && isDocente && (
        <div style={styles.modalOverlay} onClick={resetFormulario}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Crear Nuevo Curso</h2>
              <button onClick={resetFormulario} style={styles.closeButton}>✕</button>
            </div>

            <form onSubmit={handleCrearCurso} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Nombre del Curso *</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  required
                  style={styles.input}
                  placeholder="Ej: Matemáticas Avanzadas"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Código del Curso *</label>
                <input
                  type="text"
                  value={formData.codigo}
                  onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                  required
                  style={styles.input}
                  placeholder="Ej: MAT-301"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                  placeholder="Describe el curso..."
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Color</label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    style={styles.colorInput}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Fecha de Inicio</label>
                  <input
                    type="date"
                    value={formData.fechaInicio}
                    onChange={(e) => setFormData({ ...formData, fechaInicio: e.target.value })}
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Fecha de Fin</label>
                  <input
                    type="date"
                    value={formData.fechaFin}
                    onChange={(e) => setFormData({ ...formData, fechaFin: e.target.value })}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.formActions}>
                <button 
                  type="button" 
                  onClick={resetFormulario}
                  style={styles.buttonCancel}
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  style={styles.buttonSubmit}
                >
                  Crear Curso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid de cursos */}
      {cursos.length > 0 ? (
        <>
          <div style={styles.resultsInfo}>
            <p style={styles.resultsText}>
              {searchQuery 
                ? `${cursos.length} resultado(s) encontrado(s) para "${searchQuery}"`
                : `${cursos.length} curso(s) ${isEstudiante ? 'disponible(s)' : 'creado(s)'}`
              }
            </p>
          </div>

          <div style={styles.coursesGrid}>
            {cursos.map(curso => (
              <div key={curso._id} onClick={() => handleVerCurso(curso._id)}>
                <CourseCard
                  curso={curso}
                  onSolicitar={(e) => handleSolicitarUnion(curso, e)}
                  isDocente={isDocente}
                  mostrarBoton={isEstudiante}
                />
              </div>
            ))}
          </div>
        </>
      ) : (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📚</div>
          <h3 style={styles.emptyTitle}>
            {searchQuery 
              ? 'No se encontraron cursos'
              : isEstudiante 
                ? 'No hay cursos disponibles'
                : 'Aún no has creado ningún curso'}
          </h3>
          <p style={styles.emptyText}>
            {searchQuery 
              ? 'Intenta con otros términos de búsqueda'
              : isEstudiante 
                ? 'Los docentes aún no han publicado cursos'
                : 'Crea tu primer curso para comenzar'}
          </p>
          {searchQuery ? (
            <button 
              onClick={() => {
                setSearchQuery('');
                cargarCursos();
              }}
              style={styles.emptyButton}
            >
              Ver todos los cursos
            </button>
          ) : isDocente && (
            <button 
              onClick={() => setMostrarFormulario(true)}
              style={styles.emptyButton}
            >
              + Crear Primer Curso
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f9fafb',
    padding: '40px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
  },
  loader: {
    fontSize: '18px',
    color: '#6b7280',
  },
  header: {
    marginBottom: '32px',
  },
  backButton: {
    backgroundColor: 'transparent',
    color: '#6366f1',
    border: 'none',
    padding: '8px 0',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginBottom: '20px',
    transition: 'background-color 0.2s',
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0,
    marginTop: '8px',
  },
  createButton: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  alert: {
    padding: '16px 24px',
    borderRadius: '12px',
    marginBottom: '24px',
    fontSize: '15px',
    fontWeight: '500',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  searchContainer: {
    display: 'flex',
    gap: '12px',
    marginBottom: '32px',
    flexWrap: 'wrap',
  },
  searchInput: {
    flex: 1,
    minWidth: '300px',
    padding: '12px 16px',
    fontSize: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s',
    backgroundColor: 'white',
  },
  searchButton: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  clearButton: {
    backgroundColor: 'white',
    color: '#6b7280',
    padding: '12px 24px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflow: 'auto',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  },
  modalConfirmacion: {
    backgroundColor: 'white',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '500px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e5e7eb',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  closeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    fontSize: '24px',
    color: '#6b7280',
    cursor: 'pointer',
    padding: '0',
    width: '32px',
    height: '32px',
  },
  modalContent: {
    padding: '32px 24px',
    textAlign: 'center',
  },
  modalIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  modalText: {
    fontSize: '16px',
    color: '#1f2937',
    margin: 0,
    marginBottom: '12px',
    lineHeight: '1.6',
  },
  modalSubtext: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
    lineHeight: '1.5',
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    padding: '20px 24px',
    borderTop: '1px solid #e5e7eb',
  },
  form: {
    padding: '24px',
  },
  formGroup: {
    marginBottom: '20px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '12px',
    fontSize: '14px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  colorInput: {
    width: '100%',
    height: '48px',
    padding: '4px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb',
  },
  buttonCancel: {
    backgroundColor: 'white',
    color: '#6b7280',
    padding: '12px 24px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  buttonSubmit: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  buttonConfirm: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '10px 24px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  resultsInfo: {
    marginBottom: '20px',
  },
  resultsText: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },
  coursesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '24px',
  },
  emptyState: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '80px 40px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    marginTop: '40px',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '20px',
  },
  emptyTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
    marginBottom: '12px',
  },
  emptyText: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0,
    marginBottom: '24px',
  },
  emptyButton: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '12px 32px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};