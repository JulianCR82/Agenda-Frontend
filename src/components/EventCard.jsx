export const EventCard = ({ evento, onEdit, onDelete, onComplete, mostrarAcciones = true }) => {
  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const tipoIconos = {
    clase: '📚',
    examen: '📝',
    tarea: '✏️',
    reunion: '👥',
    otro: '📌'
  };

  const estadoColores = {
    pendiente: '#f59e0b',
    completado: '#10b981',
    cancelado: '#ef4444'
  };

  return (
    <div style={styles.card}>
      <div style={{ ...styles.colorBar, backgroundColor: evento.color || '#6366f1' }}></div>
      
      <div style={styles.cardContent}>
        <div style={styles.header}>
          <div>
            <div style={styles.titleRow}>
              <span style={styles.icon}>{tipoIconos[evento.tipo] || '📌'}</span>
              <h3 style={styles.title}>{evento.titulo}</h3>
            </div>
            {evento.curso && (
              <span style={styles.courseBadge}>{evento.curso.nombre}</span>
            )}
          </div>
          <span style={{
            ...styles.estadoBadge,
            backgroundColor: `${estadoColores[evento.estado]}20`,
            color: estadoColores[evento.estado]
          }}>
            {evento.estado}
          </span>
        </div>

        {evento.descripcion && (
          <p style={styles.description}>{evento.descripcion}</p>
        )}

        <div style={styles.dateInfo}>
          <div style={styles.dateItem}>
            <span style={styles.dateLabel}>Inicio:</span>
            <span style={styles.dateValue}>{formatearFecha(evento.fechaInicio)}</span>
          </div>
          <div style={styles.dateItem}>
            <span style={styles.dateLabel}>Fin:</span>
            <span style={styles.dateValue}>{formatearFecha(evento.fechaFin)}</span>
          </div>
        </div>

        {evento.creador && (
          <div style={styles.creator}>
            <span style={styles.creatorLabel}>Creado por:</span>
            <span style={styles.creatorName}>{evento.creador.nombre}</span>
          </div>
        )}

        {mostrarAcciones && (
          <div style={styles.actions}>
            {evento.estado === 'pendiente' && onComplete && (
              <button 
                onClick={() => onComplete(evento._id)}
                style={styles.buttonComplete}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
              >
                ✓ Completar
              </button>
            )}
            {onEdit && (
              <button 
                onClick={() => onEdit(evento)}
                style={styles.buttonEdit}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#4f46e5'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#6366f1'}
              >
                ✏️ Editar
              </button>
            )}
            {onDelete && (
              <button 
                onClick={() => onDelete(evento._id)}
                style={styles.buttonDelete}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}
              >
                🗑️ Eliminar
              </button>
            )}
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
  },
  colorBar: {
    height: '4px',
    width: '100%',
  },
  cardContent: {
    padding: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
    gap: '12px',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  icon: {
    fontSize: '20px',
  },
  title: {
    fontSize: '18px',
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
    display: 'inline-block',
  },
  estadoBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  description: {
    color: '#6b7280',
    fontSize: '14px',
    marginBottom: '16px',
    lineHeight: '1.5',
  },
  dateInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    marginBottom: '12px',
  },
  dateItem: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
  },
  dateLabel: {
    color: '#6b7280',
    fontWeight: '500',
  },
  dateValue: {
    color: '#1f2937',
    fontWeight: '600',
  },
  creator: {
    display: 'flex',
    gap: '8px',
    fontSize: '13px',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #e5e7eb',
  },
  creatorLabel: {
    color: '#6b7280',
  },
  creatorName: {
    color: '#1f2937',
    fontWeight: '600',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  buttonComplete: {
    backgroundColor: '#10b981',
    color: 'white',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  buttonEdit: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  buttonDelete: {
    backgroundColor: '#ef4444',
    color: 'white',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};