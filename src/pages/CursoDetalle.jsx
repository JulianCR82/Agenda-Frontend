import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cursosService } from '../api/cursos.service';
import { eventosService } from '../api/eventos.service';

export const CursoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [curso, setCurso] = useState(null);
  const [estudiantes, setEstudiantes] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [vistaActual, setVistaActual] = useState('estudiantes'); // estudiantes, solicitudes, eventos

  const isDocente = usuario?.rol === 'docente';

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      // Cargar info del curso
      const infoCurso = await cursosService.obtenerInfoCurso(id);
      setCurso(infoCurso.curso);

      if (isDocente) {
        // Cargar estudiantes
        const dataEstudiantes = await cursosService.obtenerEstudiantesCurso(id);
        setEstudiantes(dataEstudiantes.estudiantes || []);

        // Cargar solicitudes pendientes
        const dataSolicitudes = await cursosService.verSolicitudes(id);
        setSolicitudes(dataSolicitudes.solicitudes || []);

        // Cargar eventos del curso
        const dataEventos = await eventosService.obtenerEventosCurso(id);
        setEventos(dataEventos.eventos || []);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
      mostrarMensaje('Error al cargar información del curso', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAceptarSolicitud = async (estudianteId) => {
    try {
      await cursosService.aceptarSolicitud(id, estudianteId);
      mostrarMensaje('Solicitud aceptada correctamente', 'success');
      cargarDatos();
    } catch (error) {
      mostrarMensaje('Error al aceptar solicitud', 'error');
    }
  };

  const handleRechazarSolicitud = async (estudianteId) => {
    try {
      await cursosService.rechazarSolicitud(id, estudianteId);
      mostrarMensaje('Solicitud rechazada', 'success');
      cargarDatos();
    } catch (error) {
      mostrarMensaje('Error al rechazar solicitud', 'error');
    }
  };

  const mostrarMensaje = (texto, tipo) => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 4000);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loader}>Cargando...</div>
      </div>
    );
  }

  if (!curso) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>Curso no encontrado</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button 
          onClick={() => navigate('/cursos')}
          style={styles.backButton}
        >
          ← Volver a Cursos
        </button>

        <div style={styles.cursoHeader}>
          <div style={{ ...styles.colorBar, backgroundColor: curso.color || '#6366f1' }}></div>
          <div style={styles.cursoInfo}>
            <div>
              <h1 style={styles.title}>{curso.nombre}</h1>
              <span style={styles.badge}>{curso.codigo}</span>
            </div>
            {curso.descripcion && (
              <p style={styles.description}>{curso.descripcion}</p>
            )}
            <div style={styles.metadata}>
              <span style={styles.metaItem}>
                 {curso.docente?.nombre}
              </span>
              <span style={styles.metaItem}>
                 {curso.totalEstudiantes} estudiante(s)
              </span>
              {curso.fechaInicio && (
                <span style={styles.metaItem}>
                   {new Date(curso.fechaInicio).toLocaleDateString('es-ES')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mensaje */}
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

      {isDocente && (
        <>
          {/* Tabs */}
          <div style={styles.tabs}>
            <button 
              onClick={() => setVistaActual('estudiantes')}
              style={{
                ...styles.tab,
                backgroundColor: vistaActual === 'estudiantes' ? '#6366f1' : 'white',
                color: vistaActual === 'estudiantes' ? 'white' : '#6b7280',
              }}
            >
              👥 Estudiantes ({estudiantes.length})
            </button>
            <button 
              onClick={() => setVistaActual('solicitudes')}
              style={{
                ...styles.tab,
                backgroundColor: vistaActual === 'solicitudes' ? '#6366f1' : 'white',
                color: vistaActual === 'solicitudes' ? 'white' : '#6b7280',
              }}
            >
              📩 Solicitudes ({solicitudes.length})
            </button>
            <button 
              onClick={() => setVistaActual('eventos')}
              style={{
                ...styles.tab,
                backgroundColor: vistaActual === 'eventos' ? '#6366f1' : 'white',
                color: vistaActual === 'eventos' ? 'white' : '#6b7280',
              }}
            >
              📅 Eventos ({eventos.length})
            </button>
          </div>

          {/* Contenido según vista */}
          {vistaActual === 'estudiantes' && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Estudiantes Inscritos</h2>
              {estudiantes.length > 0 ? (
                <div style={styles.lista}>
                  {estudiantes.map(estudiante => (
                    <div key={estudiante._id} style={styles.card}>
                      <div style={styles.cardContent}>
                        <div>
                          <h3 style={styles.cardTitle}>{estudiante.nombre}</h3>
                          <p style={styles.cardSubtitle}>{estudiante.email}</p>
                        </div>
                        <span style={styles.dateText}>
                          Inscrito: {new Date(estudiante.fechaCreacion).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={styles.emptyState}>
                  <p style={styles.emptyText}>No hay estudiantes inscritos aún</p>
                </div>
              )}
            </div>
          )}

          {vistaActual === 'solicitudes' && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Solicitudes Pendientes</h2>
              {solicitudes.length > 0 ? (
                <div style={styles.lista}>
                  {solicitudes.map(solicitud => (
                    <div key={solicitud._id} style={styles.card}>
                      <div style={styles.cardContent}>
                        <div>
                          <h3 style={styles.cardTitle}>{solicitud.nombre}</h3>
                          <p style={styles.cardSubtitle}>{solicitud.email}</p>
                        </div>
                        <div style={styles.cardActions}>
                          <button 
                            onClick={() => handleAceptarSolicitud(solicitud._id)}
                            style={styles.acceptButton}
                          >
                            ✓ Aceptar
                          </button>
                          <button 
                            onClick={() => handleRechazarSolicitud(solicitud._id)}
                            style={styles.rejectButton}
                          >
                            ✗ Rechazar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={styles.emptyState}>
                  <p style={styles.emptyText}>No hay solicitudes pendientes</p>
                </div>
              )}
            </div>
          )}

          {vistaActual === 'eventos' && (
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Eventos del Curso</h2>
                <button 
                  onClick={() => navigate('/eventos')}
                  style={styles.createButton}
                >
                  + Crear Evento
                </button>
              </div>
              {eventos.length > 0 ? (
                <div style={styles.lista}>
                  {eventos.map(evento => (
                    <div key={evento._id} style={styles.eventoCard}>
                      <div style={{ ...styles.colorBar, backgroundColor: evento.color }}></div>
                      <div style={styles.cardContent}>
                        <div>
                          <h3 style={styles.cardTitle}>{evento.titulo}</h3>
                          <p style={styles.cardSubtitle}>
                            {new Date(evento.fechaInicio).toLocaleString('es-ES')}
                          </p>
                          <span style={styles.tipoBadge}>{evento.tipo}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={styles.emptyState}>
                  <p style={styles.emptyText}>No hay eventos para este curso</p>
                  <button 
                    onClick={() => navigate('/eventos')}
                    style={styles.emptyButton}
                  >
                    Crear primer evento
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {!isDocente && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Información del Curso</h2>
          <div style={styles.infoCard}>
            <p style={styles.infoText}>
              Este curso es impartido por <strong>{curso.docente?.nombre}</strong>.
            </p>
            <p style={styles.infoText}>
              Actualmente hay <strong>{curso.totalEstudiantes}</strong> estudiante(s) inscritos.
            </p>
          </div>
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
  cursoHeader: {
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  colorBar: {
    height: '6px',
    width: '100%',
  },
  cursoInfo: {
    padding: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
    marginBottom: '12px',
  },
  badge: {
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    padding: '6px 16px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
    marginLeft: '12px',
  },
  description: {
    fontSize: '16px',
    color: '#6b7280',
    margin: '16px 0',
    lineHeight: '1.6',
  },
  metadata: {
    display: 'flex',
    gap: '24px',
    marginTop: '16px',
    flexWrap: 'wrap',
  },
  metaItem: {
    fontSize: '14px',
    color: '#6b7280',
  },
  alert: {
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '24px',
    fontSize: '14px',
    fontWeight: '500',
  },
  tabs: {
    display: 'flex',
    gap: '12px',
    marginBottom: '32px',
  },
  tab: {
    padding: '12px 24px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  section: {
    marginBottom: '32px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '20px',
  },
  createButton: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  lista: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  cardContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  cardSubtitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '4px 0 0 0',
  },
  dateText: {
    fontSize: '13px',
    color: '#9ca3af',
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
  },
  acceptButton: {
    backgroundColor: '#10b981',
    color: 'white',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  rejectButton: {
    backgroundColor: '#ef4444',
    color: 'white',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  eventoCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  tipoBadge: {
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    marginTop: '8px',
    display: 'inline-block',
  },
  emptyState: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '60px 40px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  emptyText: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0,
  },
  emptyButton: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '16px',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '32px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  infoText: {
    fontSize: '16px',
    color: '#6b7280',
    lineHeight: '1.6',
    marginBottom: '12px',
  },
  error: {
    fontSize: '18px',
    color: '#ef4444',
    textAlign: 'center',
    padding: '40px',
  },
};