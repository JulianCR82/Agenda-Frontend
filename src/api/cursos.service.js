import api from './axios';

export const cursosService = {
  // Obtener cursos del docente
  obtenerMisCursos: async () => {
    const response = await api.get('/cursos/mios');
    return response.data;
  },

  // Buscar cursos
  buscarCursos: async (query) => {
    const response = await api.get('/cursos/buscar', {
      params: { q: query }
    });
    return response.data;
  },

  // Listar cursos disponibles
  listarCursosDisponibles: async (limite = 50, skip = 0) => {
    const response = await api.get('/cursos/disponibles', {
      params: { limite, skip }
    });
    return response.data;
  },

  // Obtener cursos del estudiante (en los que está inscrito)
  obtenerMisCursosEstudiante: async () => {
    const response = await api.get('/cursos/mis-cursos');
    return response.data;
  },

  // Crear curso (solo docentes)
  crearCurso: async (cursoData) => {
    const response = await api.post('/cursos', cursoData);
    return response.data;
  },

  // Solicitar unirse a un curso (estudiante)
  solicitarUnion: async (idCurso) => {
    const response = await api.post(`/cursos/${idCurso}/solicitar`);
    return response.data;
  },

  // Obtener información de un curso
  obtenerInfoCurso: async (idCurso) => {
    const response = await api.get(`/cursos/${idCurso}/info`);
    return response.data;
  },

  // Ver solicitudes (docente)
  verSolicitudes: async (idCurso) => {
    const response = await api.get(`/cursos/${idCurso}/solicitudes`);
    return response.data;
  },

  // Aceptar solicitud (docente)
  aceptarSolicitud: async (idCurso, idEstudiante) => {
    const response = await api.post(`/cursos/${idCurso}/aceptar`, { idEstudiante });
    return response.data;
  },

  // Rechazar solicitud (docente)
  rechazarSolicitud: async (idCurso, idEstudiante) => {
    const response = await api.post(`/cursos/${idCurso}/rechazar`, { idEstudiante });
    return response.data;
  },

  // Obtener estudiantes del curso (docente)
  obtenerEstudiantesCurso: async (idCurso) => {
    const response = await api.get(`/cursos/${idCurso}/estudiantes`);
    return response.data;
  }
};