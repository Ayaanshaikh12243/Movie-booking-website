// A horizontal progress bar with an optional label and percentage value.
// The fill color is customizable and the value is clamped between 0-100.
import styles from './ProgressBar.module.css';

// Displays a labeled progress bar with percentage text.
export default function ProgressBar({ value, label, color = 'var(--primary)' }) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={styles.wrapper}>
      {label && (
        <div className={styles.header}>
          <span className={styles.label}>{label}</span>
          <span className={styles.value}>{clamped}%</span>
        </div>
      )}
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
