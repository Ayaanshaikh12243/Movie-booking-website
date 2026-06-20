// Top navigation bar with links to Events, Dashboard, My Bookings, Login/Register.
// Shows user name, dark mode toggle, and logout when authenticated.
// Includes a hamburger menu for mobile responsiveness.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import DarkModeToggle from './DarkModeToggle';
import styles from './Navbar.module.css';

// Main navigation component - renders links, auth controls, and dark mode toggle.
export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    addToast('Logged out successfully', 'success');
    navigate('/');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link to="/" className={styles.brand}>
          <span className={styles.logo}>🎫</span>
          <span className={styles.brandText}>EventBook</span>
        </Link>

        <button
          className={styles.hamburger}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
          <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
          <span className={`${styles.bar} ${menuOpen ? styles.open : ''}`} />
        </button>

        <div className={`${styles.links} ${menuOpen ? styles.show : ''}`}>
          <Link to="/" className={styles.link} onClick={() => setMenuOpen(false)}>
            Events
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className={styles.link} onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <Link to="/bookings" className={styles.link} onClick={() => setMenuOpen(false)}>
                My Bookings
              </Link>
              <span className={styles.userName}>{user?.name}</span>
              <DarkModeToggle />
              <button onClick={handleLogout} className={styles.logoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <DarkModeToggle />
              <Link to="/login" className={styles.link} onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className={styles.link} onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
