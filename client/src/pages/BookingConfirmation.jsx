// Booking confirmation page - shows a success receipt after a booking is confirmed.
// Displays booking details (event, venue, seats, total price) and allows PDF download.
// Redirects to home if no booking state is present (e.g., direct URL access).
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { formatDate, formatSeatNumbers } from '../utils/helpers';
import { bookingHistoryAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import styles from './BookingConfirmation.module.css';

// Main component that renders the receipt card and download/action links.
export default function BookingConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const booking = location.state;

  useEffect(() => {
    if (!booking) {
      navigate('/', { replace: true });
    }
  }, [booking, navigate]);

  const handleDownload = async () => {
    if (!booking?.reservationId) {
      addToast('Receipt not available.', 'warning');
      return;
    }
    setDownloading(true);
    try {
      const blob = await bookingHistoryAPI.getReceipt(booking.reservationId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${booking.reservationId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('Receipt downloaded!', 'success');
    } catch {
      addToast('Failed to download receipt.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  if (!booking) return null;

  const bookingId = booking.reservationId || 'N/A';

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.receiptHeader}>
          <div className={styles.successIcon}>✓</div>
          <h1 className={styles.title}>Booking Confirmed!</h1>
          <p className={styles.subtitle}>
            Your seats have been successfully booked.
          </p>
        </div>

        <div className={styles.receiptBody}>
          <div className={styles.receiptRow}>
            <span className={styles.label}>Booking ID</span>
            <span className={styles.value}>{bookingId.substring(0, 8)}...</span>
          </div>
          <div className={styles.receiptRow}>
            <span className={styles.label}>Event</span>
            <span className={styles.value}>{booking.eventName}</span>
          </div>
          <div className={styles.receiptRow}>
            <span className={styles.label}>Venue</span>
            <span className={styles.value}>{booking.venue}</span>
          </div>
          <div className={styles.receiptRow}>
            <span className={styles.label}>Date & Time</span>
            <span className={styles.value}>{formatDate(booking.dateTime)}</span>
          </div>
          <div className={styles.receiptRow}>
            <span className={styles.label}>Seats</span>
            <span className={styles.value}>{formatSeatNumbers(booking.seatNumbers)}</span>
          </div>
          {booking.totalPrice > 0 && (
            <div className={styles.receiptRow}>
              <span className={styles.label}>Total Amount</span>
              <span className={styles.totalPrice}>${booking.totalPrice.toFixed(2)}</span>
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <Link to="/" className={styles.secondaryBtn}>Browse More Events</Link>
          <Link to="/bookings" className={styles.secondaryBtn}>My Bookings</Link>
          {booking.reservationId && (
            <button className={styles.primaryBtn} onClick={handleDownload} disabled={downloading}>
              {downloading ? 'Downloading...' : 'Download Receipt (PDF)'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
