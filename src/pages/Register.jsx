import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../api/auth.service';

export const Register = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'estudiante'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await authService.register(formData);
      setSuccess(response.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar');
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
            <h2 style={styles.title}>Crear Cuenta</h2>
            <p style={styles.subtitle}>Completa tus datos para registrarte</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Nombre Completo</label>
              <input
                type="text"
                placeholder="Juan Pérez"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                required
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#10b981'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Correo Electrónico</label>
              <input
                type="email"
                placeholder="tu@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#10b981'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#10b981'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Tipo de Usuario</label>
              <div style={styles.radioGroup}>
                <label style={{
                  ...styles.radioLabel,
                  borderColor: formData.rol === 'estudiante' ? '#6366f1' : '#e5e7eb',
                  backgroundColor: formData.rol === 'estudiante' ? '#eef2ff' : 'white',
                }}>
                  <input
                    type="radio"
                    value="estudiante"
                    checked={formData.rol === 'estudiante'}
                    onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                    style={styles.radio}
                  />
                  <div style={styles.radioContent}>
                    <div style={styles.radioTitle}>👨‍🎓 Estudiante</div>
                    <div style={styles.radioDescription}>Accede a cursos y contenido educativo</div>
                  </div>
                </label>

                <label style={{
                  ...styles.radioLabel,
                  borderColor: formData.rol === 'docente' ? '#10b981' : '#e5e7eb',
                  backgroundColor: formData.rol === 'docente' ? '#d1fae5' : 'white',
                }}>
                  <input
                    type="radio"
                    value="docente"
                    checked={formData.rol === 'docente'}
                    onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                    style={styles.radio}
                  />
                  <div style={styles.radioContent}>
                    <div style={styles.radioTitle}>👨‍🏫 Docente</div>
                    <div style={styles.radioDescription}>Crea y gestiona cursos para estudiantes</div>
                  </div>
                </label>
              </div>
            </div>

            {error && (
              <div style={styles.errorAlert}>
                <span>⚠️</span> {error}
              </div>
            )}

            {success && (
              <div style={styles.successAlert}>
                <span>✅</span> {success}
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
              onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#059669')}
              onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#10b981')}
            >
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </button>
          </form>

          <div style={styles.footer}>
            <p style={styles.footerText}>
              ¿Ya tienes una cuenta? {' '}
              <a href="/login" style={styles.linkBold}>Inicia sesión aquí</a>
            </p>
          </div>
        </div>
      </div>

      {/* Lado Derecho - Imagen con gradiente */}
      <div style={styles.imageSection}>
        <div style={styles.overlay}>
          <h1 style={styles.overlayTitle}>Agenda Academica</h1>
          <p style={styles.overlayText}>Únete a nuestra comunidad de aprendizaje y alcanza tus metas</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
  display: 'flex',
  minHeight: '100vh',
  width: '100vw',
  margin: 0,
  padding: 0,
},
  formSection: {
  flex: 1,
  minWidth: '50vw',
  maxWidth: '50vw',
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
    margin: '20px 0',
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
  radioGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  radio: {
    marginTop: '4px',
    cursor: 'pointer',
    width: '18px',
    height: '18px',
  },
  radioContent: {
    flex: 1,
  },
  radioTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '4px',
  },
  radioDescription: {
    fontSize: '14px',
    color: '#6b7280',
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
  successAlert: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
    padding: '12px 16px',
    borderRadius: '8px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  button: {
    backgroundColor: '#10b981',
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
    color: '#10b981',
    textDecoration: 'none',
    fontWeight: '600',
  },
imageSection: {
  flex: 1,
  minWidth: '50vw',
  maxWidth: '50vw',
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