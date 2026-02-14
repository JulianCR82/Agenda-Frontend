import api from './axios';

export const notificacionesService = {
  // Obtener mis notificaciones
  obtenerMisNotificaciones: async (filtros = {}) => {
    const response = await api.get('/notificaciones', { params: filtros });
    return response.data;
  },

  // Obtener notificaciones no leídas
  obtenerNoLeidas: async () => {
    const response = await api.get('/notificaciones/no-leidas');
    return response.data;
  },

  // Marcar como leída
  marcarComoLeida: async (notificacionId) => {
    const response = await api.patch(`/notificaciones/${notificacionId}/leer`);
    return response.data;
  },

  // Marcar todas como leídas
  marcarTodasComoLeidas: async () => {
    const response = await api.patch('/notificaciones/leer-todas');
    return response.data;
  },

  // Eliminar notificación
  eliminarNotificacion: async (notificacionId) => {
    const response = await api.delete(`/notificaciones/${notificacionId}`);
    return response.data;
  },

  // Eliminar notificaciones leídas
  eliminarLeidas: async () => {
    const response = await api.delete('/notificaciones/limpiar/leidas');
    return response.data;
  },

  // Obtener estadísticas
  obtenerEstadisticas: async () => {
    const response = await api.get('/notificaciones/estadisticas');
    return response.data;
  }
};