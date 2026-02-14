import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../api/auth.service';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  // Al cargar la app, verifica si hay un token guardado
  useEffect(() => {
    const token = localStorage.getItem('token');
    const usuarioGuardado = localStorage.getItem('usuario');
    
    if (token && usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
      } catch (error) {
        console.error('Error al parsear usuario:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      }
    }
    setLoading(false);
  }, []);

  const login = async (data) => {
    const response = await authService.login(data);
    
    // Guarda el token en localStorage
    localStorage.setItem('token', response.token);
    
    // Guarda el usuario en localStorage
    localStorage.setItem('usuario', JSON.stringify(response.usuario));
    
    // Guarda el usuario en el estado
    setUsuario(response.usuario);
  };

  const logout = () => {
    authService.logout();
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ 
      usuario, 
      loading, 
      login, 
      logout, 
      isAuthenticated: !!usuario 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook para usar el contexto en cualquier componente
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};