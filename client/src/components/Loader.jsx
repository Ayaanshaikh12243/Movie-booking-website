// Full-page loading spinner with customizable text message.
import styles from './Loader.module.css';

// Displays a centered spinner and text while content is loading.
export default function Loader({ text = 'Loading...' }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.spinner} />
      <p className={styles.text}>{text}</p>
    </div>
  );
}
