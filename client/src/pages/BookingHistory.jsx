// Booking history page - lists all of the user's past and current bookings/reservations.
// Each booking card shows event name, date, venue, seats, status badge, and total price.
// Clicking a card navigates to the full booking detail page.
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingHistoryAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { getErrorMessage, formatShortDate, formatTime, formatSeatNumbers } from '../utils/helpers';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import styles from './BookingHistory.module.css';

const statusConfig = {
  booked: { label: 'Booked', className: 'statusBooked' },
  reserved: { label: 'Reserved', className: 'statusReserved' },
  expired: { label: 'Expired', className: 'statusExpired' },
};

// Main component that renders the list of booking cards with status badges.
export default function BookingHistory() {
  const { addToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingHistoryAPI.getAll()
      .then((res) => setBookings(res.data))
      .catch((err) => addToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  if (loading) return <Loader text="Loading bookings..." />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Bookings</h1>
        <p className={styles.subtitle}>View all your reservations and bookings</p>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          icon="🎟️"
          title="No Bookings Yet"
          message="You haven't made any bookings. Browse events to get started."
          actionLabel="Browse Events"
          actionTo="/"
        />
      ) : (
        <div className={styles.list}>
          {bookings.map((b) => {
            const cfg = statusConfig[b.status] || statusConfig.reserved;
            return (
              <Link key={b._id} to={`/bookings/${b._id}`} className={styles.card}>
                <div className={styles.cardHeader}>
                  <h3 className={styles.eventName}>{b.eventName}</h3>
                  <span className={`${styles.badge} ${styles[cfg.className]}`}>{cfg.label}</span>
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.detail}>
                    <span className={styles.detailLabel}>Date</span>
                    <span>{formatShortDate(b.dateTime)}</span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.detailLabel}>Venue</span>
                    <span>{b.venue}</span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.detailLabel}>Seats</span>
                    <span>{formatSeatNumbers(b.seatNumbers)}</span>
                  </div>
                  {b.totalPrice > 0 && (
                    <div className={styles.detail}>
                      <span className={styles.detailLabel}>Total</span>
                      <span className={styles.price}>${b.totalPrice.toFixed(2)}</span>
                    </div>
                  )}
                </div>
                <div className={styles.cardFooter}>
                  <span className={styles.bookedDate}>
                    Booked on {formatShortDate(b.createdAt)} at {formatTime(b.createdAt)}
                  </span>
                  <span className={styles.viewLink}>View Details →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
