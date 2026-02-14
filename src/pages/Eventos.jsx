import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { eventosService } from '../api/eventos.service';
import { cursosService } from '../api/cursos.service';
import { EventCard } from '../components/EventCard';

export const Eventos = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [eventos, setEventos] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos'); // todos, proximos, pasados
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [eventoEditar, setEventoEditar] = useState(null);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'otro',
    fechaInicio: '',
    fechaFin: '',
    cursoId: '',
    color: '#6366f1',
    destinatarios: []
  });

  const isDocente = usuario?.rol === 'docente';

  useEffect(() => {
    cargarDatos();
  }, [filtro]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      let dataEventos;

      if (filtro === 'proximos') {
        dataEventos = await eventosService.obtenerEventosProximos(30);
      } else if (filtro === 'pasados') {
        dataEventos = await eventosService.obtenerEventosPasados();
      } else {
        dataEventos = await eventosService.obtenerMisEventos();
      }

      setEventos(dataEventos.eventos || []);

      // Cargar cursos si es docente
      if (isDocente) {
        const dataCursos = await cursosService.obtenerMisCursos();
        setCursos(dataCursos || []);
      }
    } catch (error) {
      console.error('Error al cargar eventos:', error);
      mostrarMensaje('Error al cargar eventos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validar fechas
    if (new Date(formData.fechaInicio) >= new Date(formData.fechaFin)) {
      mostrarMensaje('La fecha de inicio debe ser anterior a la fecha de fin', 'error');
      return;
    }

    try {
      if (eventoEditar) {
        // Editar evento existente
        await eventosService.editarEvento(eventoEditar._id, formData);
        mostrarMensaje('Evento actualizado correctamente', 'success');
      } else {
        // Crear nuevo evento
        await eventosService.crearEvento(formData);
        mostrarMensaje('Evento creado correctamente', 'success');
      }

      resetFormulario();
      cargarDatos();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Error al guardar el evento';
      mostrarMensaje(errorMsg, 'error');
    }
  };

  const handleEditar = (evento) => {
    setEventoEditar(evento);
    setFormData({
      titulo: evento.titulo,
      descripcion: evento.descripcion || '',
      tipo: evento.tipo,
      fechaInicio: new Date(evento.fechaInicio).toISOString().slice(0, 16),
      fechaFin: new Date(evento.fechaFin).toISOString().slice(0, 16),
      cursoId: evento.curso?._id || '',
      color: evento.color,
      estado: evento.estado
    });
    setMostrarFormulario(true);
  };

  const handleEliminar = async (eventoId) => {
    if (!window.confirm('¿Estás seguro de eliminar este evento?')) return;

    try {
      await eventosService.eliminarEvento(eventoId);
      mostrarMensaje('Evento eliminado correctamente', 'success');
      cargarDatos();
    } catch (error) {
      mostrarMensaje('Error al eliminar el evento', 'error');
    }
  };

  const handleCompletar = async (eventoId) => {
    try {
      await eventosService.marcarCompletado(eventoId);
      mostrarMensaje('Evento marcado como completado', 'success');
      cargarDatos();
    } catch (error) {
      mostrarMensaje('Error al completar el evento', 'error');
    }
  };

  const resetFormulario = () => {
    setFormData({
      titulo: '',
      descripcion: '',
      tipo: 'otro',
      fechaInicio: '',
      fechaFin: '',
      cursoId: '',
      color: '#6366f1',
      destinatarios: []
    });
    setEventoEditar(null);
    setMostrarFormulario(false);
  };

  const mostrarMensaje = (texto, tipo) => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 4000);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loader}>Cargando eventos...</div>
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
        >
          ← Volver al Dashboard
        </button>

        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.title}>📅 Mis Eventos</h1>
            <p style={styles.subtitle}>
              Gestiona tus eventos y tareas
            </p>
          </div>

          <button 
            onClick={() => setMostrarFormulario(true)}
            style={styles.createButton}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4f46e5'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#6366f1'}
          >
            + Crear Evento
          </button>
        </div>
      </div>

      {/* Mensaje de alerta */}
      {mensaje.texto && (
        <div style={{
          ...styles.alert,
          backgroundColor: mensaje.tipo === 'success' ? '#d1fae5' : '#fee2e2',
          color: mensaje.tipo === 'success' ? '#065f46' : '#991b1b',
        }}>
          {mensaje.tipo === 'success' ? '✅ ' : '⚠️ '}
          {mensaje.texto}
        </div>
      )}

      {/* Filtros */}
      <div style={styles.filtros}>
        <button 
          onClick={() => setFiltro('todos')}
          style={{
            ...styles.filtroButton,
            backgroundColor: filtro === 'todos' ? '#6366f1' : 'white',
            color: filtro === 'todos' ? 'white' : '#6b7280',
          }}
        >
          Todos
        </button>
        <button 
          onClick={() => setFiltro('proximos')}
          style={{
            ...styles.filtroButton,
            backgroundColor: filtro === 'proximos' ? '#6366f1' : 'white',
            color: filtro === 'proximos' ? 'white' : '#6b7280',
          }}
        >
          Próximos
        </button>
        <button 
          onClick={() => setFiltro('pasados')}
          style={{
            ...styles.filtroButton,
            backgroundColor: filtro === 'pasados' ? '#6366f1' : 'white',
            color: filtro === 'pasados' ? 'white' : '#6b7280',
          }}
        >
          Pasados
        </button>
      </div>

      {/* Formulario de crear/editar */}
      {mostrarFormulario && (
        <div style={styles.modalOverlay} onClick={resetFormulario}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {eventoEditar ? 'Editar Evento' : 'Crear Nuevo Evento'}
              </h2>
              <button onClick={resetFormulario} style={styles.closeButton}>✕</button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Título *</label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                  required
                  style={styles.input}
                  placeholder="Nombre del evento"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                  placeholder="Descripción del evento"
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Tipo *</label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                    style={styles.input}
                    required
                  >
                    <option value="clase">Clase</option>
                    <option value="examen">Examen</option>
                    <option value="tarea">Tarea</option>
                    <option value="reunion">Reunión</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Color</label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    style={styles.colorInput}
                  />
                </div>
              </div>

              {isDocente && cursos.length > 0 && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Curso (opcional)</label>
                  <select
                    value={formData.cursoId}
                    onChange={(e) => setFormData({ ...formData, cursoId: e.target.value })}
                    style={styles.input}
                  >
                    <option value="">Evento personal</option>
                    {cursos.map(curso => (
                      <option key={curso._id} value={curso._id}>
                        {curso.nombre} ({curso.codigo})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Fecha y hora de inicio *</label>
                  <input
                    type="datetime-local"
                    value={formData.fechaInicio}
                    onChange={(e) => setFormData({ ...formData, fechaInicio: e.target.value })}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Fecha y hora de fin *</label>
                  <input
                    type="datetime-local"
                    value={formData.fechaFin}
                    onChange={(e) => setFormData({ ...formData, fechaFin: e.target.value })}
                    required
                    style={styles.input}
                  />
                </div>
              </div>

              {eventoEditar && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Estado</label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    style={styles.input}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="completado">Completado</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
              )}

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
                  {eventoEditar ? 'Actualizar' : 'Crear'} Evento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista de eventos */}
      {eventos.length > 0 ? (
        <>
          <div style={styles.resultsInfo}>
            <p style={styles.resultsText}>
              {eventos.length} evento(s) {filtro === 'proximos' ? 'próximo(s)' : filtro === 'pasados' ? 'pasado(s)' : ''}
            </p>
          </div>

          <div style={styles.eventosGrid}>
            {eventos.map(evento => (
              <EventCard
                key={evento._id}
                evento={evento}
                onEdit={evento.creador?._id === usuario?.id ? handleEditar : null}
                onDelete={evento.creador?._id === usuario?.id ? handleEliminar : null}
                onComplete={handleCompletar}
                mostrarAcciones={true}
              />
            ))}
          </div>
        </>
      ) : (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📅</div>
          <h3 style={styles.emptyTitle}>No tienes eventos {filtro !== 'todos' && filtro}</h3>
          <p style={styles.emptyText}>
            {filtro === 'proximos' 
              ? 'No tienes eventos programados próximamente'
              : filtro === 'pasados'
              ? 'No tienes eventos pasados'
              : 'Crea tu primer evento para comenzar'}
          </p>
          <button 
            onClick={() => setMostrarFormulario(true)}
            style={styles.emptyButton}
          >
            + Crear Evento
          </button>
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
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '24px',
    fontSize: '14px',
    fontWeight: '500',
  },
  filtros: {
    display: 'flex',
    gap: '12px',
    marginBottom: '32px',
    flexWrap: 'wrap',
  },
  filtroButton: {
    padding: '10px 20px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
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
  form: {
    padding: '24px',
  },
  formGroup: {
    marginBottom: '20px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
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
  resultsInfo: {
    marginBottom: '20px',
  },
  resultsText: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },
  eventosGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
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