// Event detail page - shows full info for a single event including occupancy analytics.
// Allows users to select seats or join a waitlist if the event is sold out.
// Redirects to login if an unauthenticated user tries to book.
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventAPI, analyticsAPI, waitlistAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/helpers';
import { getErrorMessage } from '../utils/helpers';
import Loader from '../components/Loader';
import ProgressBar from '../components/ProgressBar';
import styles from './EventDetail.module.css';

// Main component that renders event details, progress bar, and action buttons.
export default function EventDetail() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [showWaitlist, setShowWaitlist] = useState(false);
  const [waitlisting, setWaitlisting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventRes, analyticsRes] = await Promise.all([
          eventAPI.getById(id),
          analyticsAPI.getById(id),
        ]);
        setEvent(eventRes.data);
        setAnalytics(analyticsRes.data);
      } catch (err) {
        addToast(getErrorMessage(err), 'error');
        navigate('/', { replace: true });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, addToast, navigate]);

  const handleSelectSeats = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${id}/seats` } } });
    } else {
      navigate(`/events/${id}/seats`);
    }
  };

  const handleJoinWaitlist = async (e) => {
    e.preventDefault();
    setWaitlisting(true);
    try {
      await waitlistAPI.join({ email: waitlistEmail, eventId: id });
      addToast('You have been added to the waitlist!', 'success');
      setShowWaitlist(false);
      setWaitlistEmail('');
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setWaitlisting(false);
    }
  };

  if (loading) return <Loader text="Loading event details..." />;
  if (!event) return null;

  const isSoldOut = analytics && analytics.available === 0;
  const isFastSelling = analytics && analytics.occupancy >= 80;
  const lowAvailability = analytics && analytics.available > 0 && analytics.available < 10;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.banner}>
          <h1 className={styles.title}>{event.name}</h1>
          <div className={styles.badges}>
            {isFastSelling && <span className={styles.fastSelling}>🔥 Fast Selling</span>}
            {lowAvailability && <span className={styles.lowAvail}>⚠ Only {analytics.available} seats left</span>}
            {isSoldOut && <span className={styles.soldOut}>Sold Out</span>}
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Date & Time</span>
              <span className={styles.infoValue}>{formatDate(event.dateTime)}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Venue</span>
              <span className={styles.infoValue}>{event.venue}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Total Seats</span>
              <span className={styles.infoValue}>{event.totalSeats}</span>
            </div>
          </div>

          {analytics && (
            <div className={styles.analytics}>
              <ProgressBar
                label="Occupancy"
                value={analytics.occupancy}
                color={analytics.occupancy >= 80 ? '#ef4444' : analytics.occupancy >= 50 ? '#f59e0b' : '#10b981'}
              />
              <div className={styles.analyticsGrid}>
                <div className={styles.analyticsItem}>
                  <span className={styles.analyticsValue}>{analytics.total}</span>
                  <span className={styles.analyticsLabel}>Total</span>
                </div>
                <div className={styles.analyticsItem}>
                  <span className={styles.analyticsValue} style={{color: '#10b981'}}>{analytics.available}</span>
                  <span className={styles.analyticsLabel}>Available</span>
                </div>
                <div className={styles.analyticsItem}>
                  <span className={styles.analyticsValue} style={{color: '#f59e0b'}}>{analytics.reserved}</span>
                  <span className={styles.analyticsLabel}>Reserved</span>
                </div>
                <div className={styles.analyticsItem}>
                  <span className={styles.analyticsValue} style={{color: '#ef4444'}}>{analytics.booked}</span>
                  <span className={styles.analyticsLabel}>Booked</span>
                </div>
              </div>
            </div>
          )}

          <div className={styles.actions}>
            {!isSoldOut ? (
              <button onClick={handleSelectSeats} className={styles.btn}>
                Select Seats
              </button>
            ) : (
              <button onClick={() => setShowWaitlist(true)} className={styles.waitlistBtn}>
                Join Waitlist
              </button>
            )}
          </div>
        </div>
      </div>

      {showWaitlist && (
        <div className={styles.waitlistOverlay}>
          <div className={styles.waitlistModal}>
            <h2 className={styles.waitlistTitle}>Join Waitlist</h2>
            <p className={styles.waitlistText}>
              This event is sold out. Enter your email to join the waitlist and get notified if seats become available.
            </p>
            <form onSubmit={handleJoinWaitlist}>
              <input
                type="email"
                className={styles.waitlistInput}
                placeholder="Your email address"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                required
              />
              <div className={styles.waitlistActions}>
                <button type="submit" className={styles.btn} disabled={waitlisting}>
                  {waitlisting ? 'Joining...' : 'Join Waitlist'}
                </button>
                <button type="button" className={styles.cancelBtn} onClick={() => setShowWaitlist(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
