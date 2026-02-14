import { useState, useEffect } from 'react';
import { notificacionesService } from '../api/notificaciones.service';
import { useNavigate } from 'react-router-dom';

export const NotificationBell = () => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [mostrarMenu, setMostrarMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    cargarNotificaciones();
    // Actualizar cada 30 segundos
    const intervalo = setInterval(cargarNotificaciones, 30000);
    return () => clearInterval(intervalo);
  }, []);

  const cargarNotificaciones = async () => {
    try {
      const data = await notificacionesService.obtenerNoLeidas();
      setNotificaciones(data.notificaciones || []);
      setNoLeidas(data.total || 0);
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
    }
  };

  const marcarComoLeida = async (id) => {
    try {
      await notificacionesService.marcarComoLeida(id);
      cargarNotificaciones();
    } catch (error) {
      console.error('Error al marcar como leída:', error);
    }
  };

  const formatearFecha = (fecha) => {
    const ahora = new Date();
    const fechaNotif = new Date(fecha);
    const diff = ahora - fechaNotif;
    const minutos = Math.floor(diff / 60000);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);

    if (minutos < 1) return 'Ahora';
    if (minutos < 60) return `Hace ${minutos}m`;
    if (horas < 24) return `Hace ${horas}h`;
    return `Hace ${dias}d`;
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

  return (
    <div style={styles.container}>
      <button 
        onClick={() => setMostrarMenu(!mostrarMenu)}
        style={styles.bellButton}
      >
        🔔
        {noLeidas > 0 && (
          <span style={styles.badge}>{noLeidas > 9 ? '9+' : noLeidas}</span>
        )}
      </button>

      {mostrarMenu && (
        <>
          <div 
            style={styles.overlay} 
            onClick={() => setMostrarMenu(false)}
          ></div>
          <div style={styles.menu}>
            <div style={styles.menuHeader}>
              <h3 style={styles.menuTitle}>Notificaciones</h3>
              <button 
                onClick={() => {
                  navigate('/notificaciones');
                  setMostrarMenu(false);
                }}
                style={styles.verTodas}
              >
                Ver todas
              </button>
            </div>

            <div style={styles.notificacionesLista}>
              {notificaciones.length > 0 ? (
                notificaciones.slice(0, 5).map(notif => (
                  <div 
                    key={notif._id} 
                    style={styles.notificacionItem}
                    onClick={() => marcarComoLeida(notif._id)}
                  >
                    <div style={styles.notifIcon}>
                      {tipoIconos[notif.tipo] || '📬'}
                    </div>
                    <div style={styles.notifContent}>
                      <p style={styles.notifTitulo}>{notif.titulo}</p>
                      <p style={styles.notifMensaje}>{notif.mensaje}</p>
                      <span style={styles.notifFecha}>
                        {formatearFecha(notif.fechaCreacion)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={styles.empty}>
                  <span style={styles.emptyIcon}>✓</span>
                  <p style={styles.emptyText}>No tienes notificaciones nuevas</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const styles = {
  container: {
    position: 'relative',
  },
  bellButton: {
    position: 'relative',
    backgroundColor: 'white',
    border: '2px solid #e5e7eb',
    borderRadius: '50%',
    width: '48px',
    height: '48px',
    fontSize: '20px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  badge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    backgroundColor: '#ef4444',
    color: 'white',
    borderRadius: '10px',
    padding: '2px 6px',
    fontSize: '11px',
    fontWeight: '700',
    minWidth: '20px',
    textAlign: 'center',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  menu: {
    position: 'absolute',
    top: '60px',
    right: 0,
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
    width: '380px',
    maxHeight: '500px',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
  },
  menuHeader: {
    padding: '20px',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  verTodas: {
    backgroundColor: 'transparent',
    color: '#6366f1',
    border: 'none',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  notificacionesLista: {
    overflowY: 'auto',
    maxHeight: '420px',
  },
  notificacionItem: {
    padding: '16px 20px',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    gap: '12px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    backgroundColor: '#f9fafb',
  },
  notifIcon: {
    fontSize: '24px',
    flexShrink: 0,
  },
  notifContent: {
    flex: 1,
  },
  notifTitulo: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1f2937',
    margin: 0,
    marginBottom: '4px',
  },
  notifMensaje: {
    fontSize: '13px',
    color: '#6b7280',
    margin: 0,
    marginBottom: '6px',
    lineHeight: '1.4',
  },
  notifFecha: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  empty: {
    padding: '60px 20px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '48px',
    display: 'block',
    marginBottom: '12px',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: '14px',
    margin: 0,
  },
};