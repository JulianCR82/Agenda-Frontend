export const StatCard = ({ title, value, icon, color = '#6366f1' }) => {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.iconContainer, backgroundColor: `${color}20` }}>
        <span style={{ fontSize: '24px' }}>{icon}</span>
      </div>
      <div style={styles.content}>
        <p style={styles.title}>{title}</p>
        <p style={{ ...styles.value, color }}>{value}</p>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  iconContainer: {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
    marginBottom: '4px',
  },
  value: {
    fontSize: '28px',
    fontWeight: '700',
    margin: 0,
  },
};