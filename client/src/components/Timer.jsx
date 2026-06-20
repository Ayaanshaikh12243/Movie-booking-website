// Countdown timer that shows MM:SS remaining until a given expiration time.
// Calls onExpire callback when time runs out and turns red under 60 seconds.
import { useState, useEffect, useRef } from 'react';
import styles from './Timer.module.css';

// Displays a live countdown and triggers onExpire when the timer hits zero.
export default function Timer({ expiresAt, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(null);
  const expiredRef = useRef(false);

  useEffect(() => {
    if (!expiresAt) {
      setTimeLeft(null);
      return;
    }

    expiredRef.current = false;

    const calculate = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft(0);
        if (!expiredRef.current) {
          expiredRef.current = true;
          onExpire?.();
        }
        return 0;
      }
      return Math.floor(diff / 1000);
    };

    setTimeLeft(calculate());

    const interval = setInterval(() => {
      const remaining = calculate();
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  if (timeLeft === null) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isUrgent = timeLeft <= 60;

  return (
    <div className={`${styles.timer} ${isUrgent ? styles.urgent : ''}`}>
      <span className={styles.icon}>⏱</span>
      <span className={styles.display}>{display}</span>
      <span className={styles.label}>remaining</span>
    </div>
  );
}
