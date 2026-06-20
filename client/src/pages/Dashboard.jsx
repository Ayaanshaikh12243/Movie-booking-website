// Dashboard page - shows the authenticated user's stats, upcoming events, and recent activity.
// Fetches dashboard data on mount and displays a skeleton loader while loading.
// Provides quick links to browse events and view full booking history.
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getErrorMessage, formatShortDate, formatTime } from '../utils/helpers';
import { SkeletonDashboard } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ActivityTimeline from '../components/ActivityTimeline';
import styles from './Dashboard.module.css';

// Main component that renders the stats cards, upcoming events list, and activity timeline.
export default function Dashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.get()
      .then((res) => setData(res.data))
      .catch((err) => addToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading) return <SkeletonDashboard />;

  const stats = [
    { label: 'Active Reservations', value: data?.stats?.activeReservations || 0, color: '#3b82f6' },
    { label: 'Total Bookings', value: data?.stats?.totalBookings || 0, color: '#10b981' },
    { label: 'Upcoming Events', value: data?.stats?.upcomingEvents || 0, color: '#8b5cf6' },
    { label: 'Total Spent', value: `$${(data?.stats?.totalSpent || 0).toFixed(2)}`, color: '#f59e0b' },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Welcome back, {user?.name || 'User'}!</p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((s) => (
          <div key={s.label} className={styles.statCard}>
            <div className={styles.statValue} style={{ color: s.color }}>{s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.grid}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Upcoming Events</h2>
            <Link to="/" className={styles.viewAll}>View All</Link>
          </div>
          {data?.upcomingEvents?.length > 0 ? (
            <div className={styles.eventList}>
              {data.upcomingEvents.map((e) => (
                <Link key={e._id} to={`/events/${e._id}`} className={styles.eventItem}>
                  <div>
                    <div className={styles.eventName}>{e.name}</div>
                    <div className={styles.eventMeta}>
                      {formatShortDate(e.dateTime)} at {formatTime(e.dateTime)} — {e.venue}
                    </div>
                  </div>
                  <span className={styles.arrow}>→</span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState icon="🎪" title="No Upcoming Events" message="Browse events to find something you like." actionLabel="Browse Events" actionTo="/" />
          )}
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent Activity</h2>
          </div>
          <ActivityTimeline activities={data?.activities} />
        </div>
      </div>
    </div>
  );
}
