import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Cursos } from './pages/Cursos';
import { Eventos } from './pages/Eventos';
import { Notificaciones } from './pages/Notificaciones';
import { Recordatorios } from './pages/Recordatorios';
import { CursoDetalle } from './pages/CursoDetalle';

// Componente para proteger rutas
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb'
      }}>
        <div style={{ fontSize: '18px', color: '#6b7280' }}>Cargando...</div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Componente para redirigir usuarios autenticados
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb'
      }}>
        <div style={{ fontSize: '18px', color: '#6b7280' }}>Cargando...</div>
      </div>
    );
  }
  
  return isAuthenticated ? <Navigate to="/dashboard" /> : children;
};

// Componente para ruta solo docentes
const DocenteRoute = ({ children }) => {
  const { usuario } = useAuth();
  
  if (usuario?.rol !== 'docente') {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rutas públicas */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />

          {/* Rutas protegidas */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          
          <Route 
            path="/cursos" 
            element={
              <PrivateRoute>
                <Cursos />
              </PrivateRoute>
            } 
          />

          <Route 
            path="/cursos/:id" 
            element={
              <PrivateRoute>
                <CursoDetalle />
              </PrivateRoute>
            } 
          />

          <Route 
            path="/eventos" 
            element={
              <PrivateRoute>
                <Eventos />
              </PrivateRoute>
            } 
          />

          <Route 
            path="/notificaciones" 
            element={
              <PrivateRoute>
                <Notificaciones />
              </PrivateRoute>
            } 
          />

          <Route 
            path="/recordatorios" 
            element={
              <PrivateRoute>
                <DocenteRoute>
                  <Recordatorios />
                </DocenteRoute>
              </PrivateRoute>
            } 
          />

          {/* Redirige la raíz según autenticación */}
          <Route 
            path="/" 
            element={
              <Navigate to="/dashboard" replace />
            } 
          />

          {/* Ruta 404 */}
          <Route 
            path="*" 
            element={
              <div style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f9fafb',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
              }}>
                <h1 style={{ fontSize: '72px', margin: 0, color: '#1f2937' }}>404</h1>
                <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '24px' }}>
                  Página no encontrada
                </p>
                <a 
                  href="/dashboard" 
                  style={{
                    backgroundColor: '#6366f1',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontWeight: '600'
                  }}
                >
                  Volver al Dashboard
                </a>
              </div>
            } 
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;