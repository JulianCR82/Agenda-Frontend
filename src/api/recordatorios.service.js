import api from './axios';

export const recordatoriosService = {
  // Obtener mis recordatorios
  obtenerMisRecordatorios: async (limite = 20) => {
    const response = await api.get('/recordatorios/mis-recordatorios', { params: { limite } });
    return response.data;
  },

  // Obtener eventos pendientes de recordatorio (solo docentes)
  obtenerEventosPendientes: async () => {
    const response = await api.get('/recordatorios/pendientes');
    return response.data;
  },

  // Enviar recordatorio manual
  enviarRecordatorioManual: async (eventoId) => {
    const response = await api.post(`/recordatorios/evento/${eventoId}/enviar`);
    return response.data;
  },

  // Obtener estadísticas (solo docentes)
  obtenerEstadisticas: async () => {
    const response = await api.get('/recordatorios/estadisticas');
    return response.data;
  }
};