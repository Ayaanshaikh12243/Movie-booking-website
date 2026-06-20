import { Link } from 'react-router-dom';
import styles from './EmptyState.module.css';

export default function EmptyState({ icon = '📭', title, message, actionLabel, actionTo }) {
  return (
    <div className={styles.container}>
      <div className={styles.icon}>{icon}</div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.message}>{message}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className={styles.action}>{actionLabel}</Link>
      )}
    </div>
  );
}
