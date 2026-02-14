import api from './axios';

export const eventosService = {
  // Crear evento
  crearEvento: async (eventoData) => {
    const response = await api.post('/eventos', eventoData);
    return response.data;
  },

  // Obtener mis eventos
  obtenerMisEventos: async (filtros = {}) => {
    const response = await api.get('/eventos/mis-eventos', { params: filtros });
    return response.data;
  },

  // Obtener eventos próximos
  obtenerEventosProximos: async (dias = 7) => {
    const response = await api.get('/eventos/proximos', { params: { dias } });
    return response.data;
  },

  // Obtener eventos pasados
  obtenerEventosPasados: async (limite = 50) => {
    const response = await api.get('/eventos/pasados', { params: { limite } });
    return response.data;
  },

  // Obtener eventos de un curso (solo docente)
  obtenerEventosCurso: async (cursoId) => {
    const response = await api.get(`/eventos/curso/${cursoId}`);
    return response.data;
  },

  // Obtener un evento por ID
  obtenerEventoPorId: async (eventoId) => {
    const response = await api.get(`/eventos/${eventoId}`);
    return response.data;
  },

  // Editar evento
  editarEvento: async (eventoId, eventoData) => {
    const response = await api.put(`/eventos/${eventoId}`, eventoData);
    return response.data;
  },

  // Eliminar evento
  eliminarEvento: async (eventoId) => {
    const response = await api.delete(`/eventos/${eventoId}`);
    return response.data;
  },

  // Marcar como completado
  marcarCompletado: async (eventoId) => {
    const response = await api.patch(`/eventos/${eventoId}/completar`);
    return response.data;
  }
};