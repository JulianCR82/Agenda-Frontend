import axios from 'axios';

// Crea una instancia de axios configurada para tu backend
const api = axios.create({
  baseURL: 'http://localhost:4000/api', // url de mi backend
  headers: {
    'Content-Type': 'application/json'
  }
});

// INTERCEPTOR: Antes de cada petición, agrega el token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// INTERCEPTOR: Si el backend responde 401, borra el token y redirige al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;