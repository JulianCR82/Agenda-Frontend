import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificacionesService } from '../api/notificaciones.service';

export const Notificaciones = () => {
  const navigate = useNavigate();
  const [notificaciones, setNotificaciones] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todas'); // todas, noLeidas, leidas
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  useEffect(() => {
    cargarNotificaciones();
    cargarEstadisticas();
  }, [filtro]);

  const cargarNotificaciones = async () => {
    try {
      setLoading(true);
      let params = {};
      
      if (filtro === 'noLeidas') {
        params.leida = false;
      } else if (filtro === 'leidas') {
        params.leida = true;
      }

      const data = await notificacionesService.obtenerMisNotificaciones(params);
      setNotificaciones(data.notificaciones || []);
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
      mostrarMensaje('Error al cargar notificaciones', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const data = await notificacionesService.obtenerEstadisticas();
      setEstadisticas(data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const handleMarcarLeida = async (id) => {
    try {
      await notificacionesService.marcarComoLeida(id);
      cargarNotificaciones();
      cargarEstadisticas();
    } catch (error) {
      mostrarMensaje('Error al marcar como leída', 'error');
    }
  };

  const handleMarcarTodasLeidas = async () => {
    try {
      await notificacionesService.marcarTodasComoLeidas();
      mostrarMensaje('Todas las notificaciones marcadas como leídas', 'success');
      cargarNotificaciones();
      cargarEstadisticas();
    } catch (error) {
      mostrarMensaje('Error al marcar todas como leídas', 'error');
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta notificación?')) return;

    try {
      await notificacionesService.eliminarNotificacion(id);
      mostrarMensaje('Notificación eliminada', 'success');
      cargarNotificaciones();
      cargarEstadisticas();
    } catch (error) {
      mostrarMensaje('Error al eliminar', 'error');
    }
  };

  const handleEliminarLeidas = async () => {
    if (!window.confirm('¿Eliminar todas las notificaciones leídas?')) return;

    try {
      const response = await notificacionesService.eliminarLeidas();
      mostrarMensaje(`${response.eliminadas} notificación(es) eliminada(s)`, 'success');
      cargarNotificaciones();
      cargarEstadisticas();
    } catch (error) {
      mostrarMensaje('Error al eliminar notificaciones', 'error');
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

  const tipoIconos = {
    evento_nuevo: '📅',
    recordatorio_evento: '⏰',
    solicitud_aceptada: '✅',
    solicitud_rechazada: '❌',
    evento_editado: '✏️',
    evento_cancelado: '🚫',
    otro: '📬'
  };

  const tipoColores = {
    evento_nuevo: '#6366f1',
    recordatorio_evento: '#f59e0b',
    solicitud_aceptada: '#10b981',
    solicitud_rechazada: '#ef4444',
    evento_editado: '#8b5cf6',
    evento_cancelado: '#ef4444',
    otro: '#6b7280'
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loader}>Cargando notificaciones...</div>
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
            <h1 style={styles.title}>🔔 Notificaciones</h1>
            <p style={styles.subtitle}>
              Mantente al día con tus actualizaciones
            </p>
          </div>

          <div style={styles.headerActions}>
            <button 
              onClick={handleMarcarTodasLeidas}
              style={styles.actionButton}
              disabled={estadisticas?.noLeidas === 0}
            >
              ✓ Marcar todas como leídas
            </button>
            <button 
              onClick={handleEliminarLeidas}
              style={styles.actionButtonDanger}
              disabled={estadisticas?.leidas === 0}
            >
              🗑️ Limpiar leídas
            </button>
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
            <span style={styles.statNumber}>{estadisticas.total}</span>
            <span style={styles.statLabel}>Total</span>
          </div>
          <div style={styles.statCard}>
            <span style={{ ...styles.statNumber, color: '#f59e0b' }}>{estadisticas.noLeidas}</span>
            <span style={styles.statLabel}>No leídas</span>
          </div>
          <div style={styles.statCard}>
            <span style={{ ...styles.statNumber, color: '#10b981' }}>{estadisticas.leidas}</span>
            <span style={styles.statLabel}>Leídas</span>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div style={styles.filtros}>
        <button 
          onClick={() => setFiltro('todas')}
          style={{
            ...styles.filtroButton,
            backgroundColor: filtro === 'todas' ? '#6366f1' : 'white',
            color: filtro === 'todas' ? 'white' : '#6b7280',
          }}
        >
          Todas ({estadisticas?.total || 0})
        </button>
        <button 
          onClick={() => setFiltro('noLeidas')}
          style={{
            ...styles.filtroButton,
            backgroundColor: filtro === 'noLeidas' ? '#6366f1' : 'white',
            color: filtro === 'noLeidas' ? 'white' : '#6b7280',
          }}
        >
          No leídas ({estadisticas?.noLeidas || 0})
        </button>
        <button 
          onClick={() => setFiltro('leidas')}
          style={{
            ...styles.filtroButton,
            backgroundColor: filtro === 'leidas' ? '#6366f1' : 'white',
            color: filtro === 'leidas' ? 'white' : '#6b7280',
          }}
        >
          Leídas ({estadisticas?.leidas || 0})
        </button>
      </div>

      {/* Lista de notificaciones */}
      {notificaciones.length > 0 ? (
        <div style={styles.notificacionesLista}>
          {notificaciones.map(notif => (
            <div 
              key={notif._id} 
              style={{
                ...styles.notificacionCard,
                backgroundColor: notif.leida ? 'white' : '#f0f9ff',
                borderLeft: `4px solid ${tipoColores[notif.tipo] || '#6b7280'}`
              }}
            >
              <div style={styles.notifIcon}>
                {tipoIconos[notif.tipo] || '📬'}
              </div>

              <div style={styles.notifContent}>
                <div style={styles.notifHeader}>
                  <h3 style={styles.notifTitulo}>{notif.titulo}</h3>
                  {!notif.leida && (
                    <span style={styles.noLeidaBadge}>Nueva</span>
                  )}
                </div>

                <p style={styles.notifMensaje}>{notif.mensaje}</p>

                {notif.curso && (
                  <span style={styles.courseBadge}>
                    📚 {notif.curso.nombre}
                  </span>
                )}

                <div style={styles.notifFooter}>
                  <span style={styles.notifFecha}>
                    {formatearFecha(notif.fechaCreacion)}
                  </span>

                  <div style={styles.notifActions}>
                    {!notif.leida && (
                      <button 
                        onClick={() => handleMarcarLeida(notif._id)}
                        style={styles.actionButtonSmall}
                      >
                        ✓ Marcar como leída
                      </button>
                    )}
                    <button 
                      onClick={() => handleEliminar(notif._id)}
                      style={styles.deleteButtonSmall}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>✓</div>
          <h3 style={styles.emptyTitle}>
            {filtro === 'noLeidas' 
              ? 'No tienes notificaciones sin leer'
              : filtro === 'leidas'
              ? 'No tienes notificaciones leídas'
              : 'No tienes notificaciones'}
          </h3>
          <p style={styles.emptyText}>
            {filtro === 'todas' 
              ? 'Cuando recibas notificaciones, aparecerán aquí'
              : 'Cambia el filtro para ver otras notificaciones'}
          </p>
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
    marginBottom: '20px',
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  actionButton: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  actionButtonDanger: {
    backgroundColor: '#ef4444',
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
    marginBottom: '32px',
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  statNumber: {
    display: 'block',
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '8px',
  },
  statLabel: {
    display: 'block',
    fontSize: '14px',
    color: '#6b7280',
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
  notificacionesLista: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  notificacionCard: {
    display: 'flex',
    gap: '16px',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  },
  notifIcon: {
    fontSize: '32px',
    flexShrink: 0,
  },
  notifContent: {
    flex: 1,
  },
  notifHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  notifTitulo: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  noLeidaBadge: {
    backgroundColor: '#3b82f6',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  notifMensaje: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
    marginBottom: '12px',
    lineHeight: '1.6',
  },
  courseBadge: {
    display: 'inline-block',
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    marginBottom: '12px',
  },
  notifFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid #e5e7eb',
  },
  notifFecha: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  notifActions: {
    display: 'flex',
    gap: '8px',
  },
  actionButtonSmall: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '6px 12px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  deleteButtonSmall: {
    backgroundColor: '#ef4444',
    color: 'white',
    padding: '6px 12px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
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