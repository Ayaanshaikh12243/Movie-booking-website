// Button that toggles between dark and light mode using the useTheme hook.
import { useTheme } from '../hooks/useTheme';
import styles from './DarkModeToggle.module.css';

// Renders a sun/moon button that switches the app theme.
export default function DarkModeToggle() {
  const { dark, toggle } = useTheme();

  return (
    <button className={styles.toggle} onClick={toggle} aria-label="Toggle dark mode">
      {dark ? '☀️' : '🌙'}
    </button>
  );
}
