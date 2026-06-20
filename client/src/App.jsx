// Root component of the app. Lays out the Navbar, the main content area (with all routes),
// and the global Toast notification component.

import AppRoutes from './routes/AppRoutes';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import styles from './App.module.css';

// Main app component — renders the navigation bar, page content via routes, and toasts.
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
