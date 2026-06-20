import styles from './Skeleton.module.css';

export function SkeletonCard() {
  return (
    <div className={styles.card}>
      <div className={`${styles.line} ${styles.title}`} />
      <div className={styles.lines}>
        <div className={styles.line} />
        <div className={styles.line} />
        <div className={`${styles.line} ${styles.short}`} />
      </div>
    </div>
  );
}

export function SkeletonSeatGrid() {
  return (
    <div className={styles.seatGrid}>
      <div className={styles.stage} />
      <div className={styles.rows}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.seatRow}>
            {Array.from({ length: 10 }).map((_, j) => (
              <div key={j} className={styles.seat} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className={styles.dashboard}>
      <div className={styles.statsRow}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={styles.statCard}>
            <div className={`${styles.line} ${styles.short}`} />
            <div className={styles.line} />
          </div>
        ))}
      </div>
      <div className={styles.line} style={{ height: 200 }} />
    </div>
  );
}
