export const CourseCard = ({ curso, onSolicitar, onVerDetalle, isDocente, mostrarBoton = true }) => {
  const handleSolicitar = (e) => {
    e.stopPropagation(); // Evitar que se active el click de la card
    if (onSolicitar) {
      onSolicitar(e);
    }
  };

  const handleCardClick = () => {
    if (onVerDetalle) {
      onVerDetalle();
    }
  };

  return (
    <div 
      style={styles.card}
      onClick={handleCardClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
      }}
    >
      <div style={{ ...styles.colorBar, backgroundColor: curso.color || '#6366f1' }}></div>
      
      <div style={styles.cardContent}>
        <div style={styles.cardHeader}>
          <h3 style={styles.courseTitle}>{curso.nombre}</h3>
          <span style={styles.courseBadge}>{curso.codigo}</span>
        </div>

        {curso.descripcion && (
          <p style={styles.courseDescription}>{curso.descripcion}</p>
        )}

        <div style={styles.courseInfo}>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>👨‍🏫 Docente:</span>
            <span style={styles.infoValue}>
              {curso.docente?.nombre || 'No especificado'}
            </span>
          </div>

          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>👥 Estudiantes:</span>
            <span style={styles.infoValue}>
              {curso.totalEstudiantes || curso.estudiantes?.length || 0}
            </span>
          </div>

          {curso.fechaInicio && (
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>📅 Inicio:</span>
              <span style={styles.infoValue}>
                {new Date(curso.fechaInicio).toLocaleDateString('es-ES')}
              </span>
            </div>
          )}
        </div>

        {mostrarBoton && !isDocente && (
          <button 
            onClick={handleSolicitar}
            style={styles.button}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#4f46e5'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#6366f1'}
          >
            Solicitar Unirse
          </button>
        )}

        {isDocente && curso.solicitudesPendientes > 0 && (
          <div style={styles.alertBadge}>
            {curso.solicitudesPendientes} solicitud(es) pendiente(s)
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    position: 'relative',
  },
  colorBar: {
    height: '4px',
    width: '100%',
  },
  cardContent: {
    padding: '20px',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    flexWrap: 'wrap',
    gap: '8px',
  },
  courseTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  courseBadge: {
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
  },
  courseDescription: {
    color: '#6b7280',
    fontSize: '14px',
    marginBottom: '16px',
    lineHeight: '1.5',
  },
  courseInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '16px',
    padding: '12px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
  },
  infoLabel: {
    color: '#6b7280',
    fontWeight: '500',
  },
  infoValue: {
    color: '#1f2937',
    fontWeight: '600',
  },
  button: {
    width: '100%',
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '10px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  alertBadge: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '8px 12px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    textAlign: 'center',
  },
};