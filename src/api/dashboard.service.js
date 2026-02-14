import api from './axios';

export const dashboardService = {
  // Dashboard general (detecta automáticamente el rol)
  obtenerDashboard: async () => {
    const response = await api.get('/dashboard');
    return response.data;
  },

  // Dashboard específico de estudiante
  obtenerDashboardEstudiante: async () => {
    const response = await api.get('/dashboard/estudiante');
    return response.data;
  },

  // Dashboard específico de docente
  obtenerDashboardDocente: async () => {
    const response = await api.get('/dashboard/docente');
    return response.data;
  }
};