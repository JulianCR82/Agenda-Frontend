import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recordatoriosService } from '../api/recordatorios.service';

export const Recordatorios = () => {
  const navigate = useNavigate();
  const [recordatorios, setRecordatorios] = useState([]);
  const [eventosPendientes, setEventosPendientes] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vista, setVista] = useState('historial'); // historial o pendientes
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      // Cargar historial de recordatorios
      const dataRecordatorios = await recordatoriosService.obtenerMisRecordatorios(50);
      setRecordatorios(dataRecordatorios.recordatorios || []);

      // Cargar eventos pendientes de enviar recordatorio
      const dataPendientes = await recordatoriosService.obtenerEventosPendientes();
      setEventosPendientes(dataPendientes.eventos || []);

      // Cargar estadísticas
      const dataEstadisticas = await recordatoriosService.obtenerEstadisticas();
      setEstadisticas(dataEstadisticas);

    } catch (error) {
      console.error('Error al cargar datos:', error);
      mostrarMensaje('Error al cargar los recordatorios', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEnviarRecordatorio = async (eventoId) => {
    if (!window.confirm('¿Enviar recordatorio a todos los estudiantes de este evento?')) return;

    try {
      const response = await recordatoriosService.enviarRecordatorioManual(eventoId);
      mostrarMensaje(
        `Recordatorio enviado a ${response.notificacionesEnviadas} estudiante(s)`, 
        'success'
      );
      cargarDatos();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Error al enviar recordatorio';
      mostrarMensaje(errorMsg, 'error');
    }
  };

  const mostrarMensaje = (texto, tipo) => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 4000);
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calcularTiempoHasta = (fecha) => {
    const ahora = new Date();
    const fechaEvento = new Date(fecha);
    const diff = fechaEvento - ahora;
    const horas = Math.floor(diff / (1000 * 60 * 60));
    const dias = Math.floor(horas / 24);

    if (dias > 0) return `En ${dias} día(s)`;
    if (horas > 0) return `En ${horas} hora(s)`;
    return 'Muy pronto';
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loader}>Cargando recordatorios...</div>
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
            <h1 style={styles.title}>⏰ Gestión de Recordatorios</h1>
            <p style={styles.subtitle}>
              Administra los recordatorios automáticos para tus estudiantes
            </p>
          </div>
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

      {/* Estadísticas */}
      {estadisticas && (
        <div style={styles.estadisticas}>
          <div style={styles.statCard}>
            <span style={styles.statIcon}>📊</span>
            <div>
              <span style={styles.statNumber}>{estadisticas.totalRecordatorios}</span>
              <span style={styles.statLabel}>Total Enviados</span>
            </div>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statIcon}>✅</span>
            <div>
              <span style={styles.statNumber}>{estadisticas.recordatoriosExitosos}</span>
              <span style={styles.statLabel}>Exitosos</span>
            </div>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statIcon}>⏳</span>
            <div>
              <span style={styles.statNumber}>{estadisticas.recordatoriosPendientes}</span>
              <span style={styles.statLabel}>Pendientes</span>
            </div>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statIcon}>👥</span>
            <div>
              <span style={styles.statNumber}>{estadisticas.estudiantesNotificados}</span>
              <span style={styles.statLabel}>Estudiantes Notificados</span>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div style={styles.infoBox}>
        <div style={styles.infoIcon}>ℹ️</div>
        <div>
          <h3 style={styles.infoTitle}>¿Cómo funcionan los recordatorios?</h3>
          <p style={styles.infoText}>
            Los recordatorios se envían automáticamente 24 horas antes de cada evento a todos 
            los estudiantes inscritos en el curso. También puedes enviar recordatorios manuales 
            cuando lo necesites.
          </p>
        </div>
      </div>

      {/* Pestañas */}
      <div style={styles.tabs}>
        <button 
          onClick={() => setVista('historial')}
          style={{
            ...styles.tab,
            backgroundColor: vista === 'historial' ? '#6366f1' : 'white',
            color: vista === 'historial' ? 'white' : '#6b7280',
          }}
        >
          📜 Historial ({recordatorios.length})
        </button>
        <button 
          onClick={() => setVista('pendientes')}
          style={{
            ...styles.tab,
            backgroundColor: vista === 'pendientes' ? '#6366f1' : 'white',
            color: vista === 'pendientes' ? 'white' : '#6b7280',
          }}
        >
          ⏰ Eventos Pendientes ({eventosPendientes.length})
        </button>
      </div>

      {/* Contenido según vista */}
      {vista === 'historial' ? (
        recordatorios.length > 0 ? (
          <div style={styles.lista}>
            {recordatorios.map(recordatorio => (
              <div key={recordatorio._id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <div>
                    <h3 style={styles.cardTitle}>
                      {recordatorio.evento?.titulo || 'Evento eliminado'}
                    </h3>
                    {recordatorio.evento?.curso && (
                      <span style={styles.courseBadge}>
                        📚 {recordatorio.evento.curso.nombre}
                      </span>
                    )}
                  </div>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: recordatorio.estado === 'enviado' ? '#d1fae5' : 
                                   recordatorio.estado === 'pendiente' ? '#fef3c7' : '#fee2e2',
                    color: recordatorio.estado === 'enviado' ? '#065f46' : 
                          recordatorio.estado === 'pendiente' ? '#92400e' : '#991b1b',
                  }}>
                    {recordatorio.estado === 'enviado' ? '✓ Enviado' : 
                     recordatorio.estado === 'pendiente' ? '⏳ Pendiente' : '✗ Fallido'}
                  </span>
                </div>

                <div style={styles.cardBody}>
                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>👥 Notificados:</span>
                    <span style={styles.infoValue}>
                      {recordatorio.notificacionesEnviadas} estudiante(s)
                    </span>
                  </div>

                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>📅 Fecha del evento:</span>
                    <span style={styles.infoValue}>
                      {recordatorio.evento?.fechaInicio 
                        ? formatearFecha(recordatorio.evento.fechaInicio)
                        : 'No disponible'}
                    </span>
                  </div>

                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>📤 Enviado:</span>
                    <span style={styles.infoValue}>
                      {formatearFecha(recordatorio.fechaEnvio)}
                    </span>
                  </div>

                  {recordatorio.tipo && (
                    <div style={styles.infoRow}>
                      <span style={styles.infoLabel}>Tipo:</span>
                      <span style={styles.tipoBadge}>
                        {recordatorio.tipo === 'automatico' ? '🤖 Automático' : '👤 Manual'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>📜</div>
            <h3 style={styles.emptyTitle}>No hay recordatorios en el historial</h3>
            <p style={styles.emptyText}>
              Los recordatorios enviados aparecerán aquí
            </p>
          </div>
        )
      ) : (
        eventosPendientes.length > 0 ? (
          <div style={styles.lista}>
            {eventosPendientes.map(evento => (
              <div key={evento._id} style={styles.card}>
                <div style={{
                  ...styles.colorBar,
                  backgroundColor: evento.color || '#6366f1'
                }}></div>

                <div style={styles.cardContent}>
                  <div style={styles.cardHeader}>
                    <div>
                      <h3 style={styles.cardTitle}>{evento.titulo}</h3>
                      {evento.curso && (
                        <span style={styles.courseBadge}>
                          📚 {evento.curso.nombre}
                        </span>
                      )}
                    </div>
                    <span style={styles.tiempoRestante}>
                      {calcularTiempoHasta(evento.fechaInicio)}
                    </span>
                  </div>

                  {evento.descripcion && (
                    <p style={styles.descripcion}>{evento.descripcion}</p>
                  )}

                  <div style={styles.cardBody}>
                    <div style={styles.infoRow}>
                      <span style={styles.infoLabel}>📅 Fecha:</span>
                      <span style={styles.infoValue}>
                        {formatearFecha(evento.fechaInicio)}
                      </span>
                    </div>

                    <div style={styles.infoRow}>
                      <span style={styles.infoLabel}>👥 Estudiantes:</span>
                      <span style={styles.infoValue}>
                        {evento.curso?.totalEstudiantes || 0}
                      </span>
                    </div>

                    <div style={styles.infoRow}>
                      <span style={styles.infoLabel}>Tipo:</span>
                      <span style={styles.tipoBadge}>
                        {evento.tipo === 'clase' ? '📚 Clase' :
                         evento.tipo === 'examen' ? '📝 Examen' :
                         evento.tipo === 'tarea' ? '✏️ Tarea' :
                         evento.tipo === 'reunion' ? '👥 Reunión' : '📌 Otro'}
                      </span>
                    </div>
                  </div>

                  <div style={styles.cardActions}>
                    <button 
                      onClick={() => handleEnviarRecordatorio(evento._id)}
                      style={styles.sendButton}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#4f46e5'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#6366f1'}
                    >
                      📤 Enviar Recordatorio Ahora
                    </button>
                    <button 
                      onClick={() => navigate('/eventos')}
                      style={styles.viewButton}
                    >
                      Ver Evento
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>✅</div>
            <h3 style={styles.emptyTitle}>No hay eventos pendientes</h3>
            <p style={styles.emptyText}>
              Todos los eventos próximos ya tienen recordatorios programados
            </p>
          </div>
        )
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
    marginBottom: '24px',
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
  alert: {
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '24px',
    fontSize: '14px',
    fontWeight: '500',
  },
  estadisticas: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statIcon: {
    fontSize: '32px',
  },
  statNumber: {
    display: 'block',
    fontSize: '28px',
    fontWeight: '700',
    color: '#1f2937',
  },
  statLabel: {
    display: 'block',
    fontSize: '13px',
    color: '#6b7280',
    marginTop: '4px',
  },
  infoBox: {
    backgroundColor: '#dbeafe',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '32px',
    display: 'flex',
    gap: '16px',
  },
  infoIcon: {
    fontSize: '24px',
    flexShrink: 0,
  },
  infoTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#1e40af',
    margin: 0,
    marginBottom: '8px',
  },
  infoText: {
    fontSize: '14px',
    color: '#1e3a8a',
    margin: 0,
    lineHeight: '1.6',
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
  lista: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
    position: 'relative',
  },
  colorBar: {
    height: '4px',
    width: '100%',
  },
  cardContent: {
    padding: '20px',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
    gap: '16px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
    marginBottom: '8px',
  },
  courseBadge: {
    display: 'inline-block',
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  statusBadge: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    flexShrink: 0,
  },
  tiempoRestante: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    flexShrink: 0,
  },
  descripcion: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
    marginBottom: '16px',
    lineHeight: '1.5',
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
  },
  infoLabel: {
    color: '#6b7280',
    fontWeight: '500',
  },
  infoValue: {
    color: '#1f2937',
    fontWeight: '600',
  },
  tipoBadge: {
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
  },
  cardActions: {
    display: 'flex',
    gap: '12px',
    paddingTop: '16px',
    borderTop: '1px solid #e5e7eb',
  },
  sendButton: {
    flex: 1,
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
  viewButton: {
    backgroundColor: 'white',
    color: '#6b7280',
    padding: '12px 24px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  emptyState: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '80px 40px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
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
  },
};