import api from './axios';

export const authService = {
  // Llama a POST /api/auth/register
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data; // { message: "Usuario registrado correctamente" }
  },

  // Llama a POST /api/auth/login
  login: async (data) => {
    const response = await api.post('/auth/login', data);
    return response.data; // { token: "...", usuario: { id, nombre, email, rol } }
  },

  // Borra el token del localStorage
  logout: () => {
    localStorage.removeItem('token');
  }
};