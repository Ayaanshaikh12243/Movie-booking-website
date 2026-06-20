import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './ExpiredModal.module.css';

export default function ExpiredModal({ show }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => navigate('/', { replace: true }), 4000);
      return () => clearTimeout(timer);
    }
  }, [show, navigate]);

  if (!show) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.icon}>⏰</div>
        <h2 className={styles.title}>Reservation Expired</h2>
        <p className={styles.message}>
          Your reservation time has run out. The seats have been released.
          You will be redirected to the events page.
        </p>
        <button className={styles.btn} onClick={() => navigate('/', { replace: true })}>
          Go to Events
        </button>
      </div>
    </div>
  );
}
