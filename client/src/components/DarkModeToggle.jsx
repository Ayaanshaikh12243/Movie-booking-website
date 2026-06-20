import { useTheme } from '../hooks/useTheme';
import styles from './DarkModeToggle.module.css';

export default function DarkModeToggle() {
  const { dark, toggle } = useTheme();

  return (
    <button className={styles.toggle} onClick={toggle} aria-label="Toggle dark mode">
      {dark ? '☀️' : '🌙'}
    </button>
  );
}
