import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Lado Izquierdo - Card con formulario */}
      <div style={styles.formSection}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h2 style={styles.title}>Iniciar Sesión</h2>
            <p style={styles.subtitle}>Ingresa tus credenciales para acceder</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Correo Electrónico</label>
              <input
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#6366f1'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#6366f1'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={styles.forgotPassword}>
              <a href="#" style={styles.link}>¿Olvidaste tu contraseña?</a>
            </div>

            {error && (
              <div style={styles.errorAlert}>
                <span>⚠️</span> {error}
              </div>
            )}

            <button 
              type="submit" 
              style={{
                ...styles.button,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
              disabled={loading}
              onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#4f46e5')}
              onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#6366f1')}
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>

          <div style={styles.footer}>
            <p style={styles.footerText}>
              ¿No tienes una cuenta? {' '}
              <a href="/register" style={styles.linkBold}>Regístrate aquí</a>
            </p>
          </div>
        </div>
      </div>

      {/* Lado Derecho - Imagen con gradiente */}
      <div style={styles.imageSection}>
        <div style={styles.overlay}>
          <h1 style={styles.overlayTitle}>Bienvenido de nuevo</h1>
          <p style={styles.overlayText}>Inicia sesión para continuar con tu aprendizaje</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
  display: 'flex',
  height: '100vh',
  width: '100%',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  margin: 0,
  padding: 0,
  flexWrap: 'nowrap', // <-- agregado
},
formSection: {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#f9fafb',
},

  card: {
    backgroundColor: 'white',
    borderRadius: '16px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
    padding: '48px',
    width: '100%',
    maxWidth: '480px',
  },
  cardHeader: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    padding: '12px 16px',
    fontSize: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s',
    backgroundColor: 'white',
    color: "#000",
    boxSizing: 'border-box',
  },
  forgotPassword: {
    textAlign: 'right',
    marginTop: '-8px',
  },
  link: {
    color: '#6366f1',
    fontSize: '14px',
    textDecoration: 'none',
    fontWeight: '500',
  },
  errorAlert: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  button: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '14px',
    fontSize: '16px',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: '8px',
  },
  footer: {
    marginTop: '32px',
    paddingTop: '32px',
    borderTop: '1px solid #e5e7eb',
    textAlign: 'center',
  },
  footerText: {
    color: '#6b7280',
    fontSize: '14px',
    margin: 0,
  },
  linkBold: {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: '600',
  },
  imageSection: {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundImage: `
    linear-gradient(135deg, rgba(102, 126, 234, 0.8), rgba(118, 75, 162, 0.8)),
    url("https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1600&q=80")
  `,
  backgroundBlendMode: 'overlay',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
},
  overlay: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    padding: '60px',
    textAlign: 'center',
  },
  overlayTitle: {
    fontSize: '48px',
    fontWeight: 'bold',
    margin: 0,
    marginBottom: '20px',
    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  overlayText: {
    fontSize: '20px',
    maxWidth: '500px',
    opacity: 0.95,
    margin: 0,
    lineHeight: '1.6',
    textShadow: '0 1px 2px rgba(0,0,0,0.1)',
  },
  

  
};