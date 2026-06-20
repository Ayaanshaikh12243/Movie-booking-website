import AppRoutes from './routes/AppRoutes';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.app}>
      <Navbar />
      <main className={styles.main}>
        <AppRoutes />
      </main>
      <Toast />
    </div>
  );
}
