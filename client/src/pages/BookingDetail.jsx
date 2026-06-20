// Booking detail page - shows full details for a single booking including seat analytics.
// Displays event info, seat numbers, total price, status, and a progress bar for occupancy.
// Allows downloading a PDF receipt if the booking status is "booked".
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingHistoryAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { getErrorMessage, formatDate, formatSeatNumbers } from '../utils/helpers';
import Loader from '../components/Loader';
import ProgressBar from '../components/ProgressBar';
import styles from './BookingDetail.module.css';

// Main component that renders the booking details card, seat analytics, and download button.
export default function BookingDetail() {
  const { id } = useParams();
  const { addToast } = useToast();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    bookingHistoryAPI.getById(id)
      .then((res) => setBooking(res.data))
      .catch((err) => addToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id, addToast]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = await bookingHistoryAPI.getReceipt(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('Receipt downloaded!', 'success');
    } catch (err) {
      addToast('Failed to download receipt.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <Loader text="Loading booking details..." />;
  if (!booking) return null;

  const statusColors = {
    booked: '#10b981',
    reserved: '#3b82f6',
    expired: '#ef4444',
  };

  const bookedCount = booking.seats?.filter(s => s.status === 'booked').length || 0;
  const totalSeats = booking.seats?.length || 0;
  const occupancy = totalSeats > 0 ? Math.round((bookedCount / totalSeats) * 100) : 0;

  return (
    <div className={styles.page}>
      <Link to="/bookings" className={styles.back}>← Back to My Bookings</Link>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <h1 className={styles.title}>Booking Details</h1>
            <p className={styles.id}>ID: {booking._id}</p>
          </div>
          <span className={`${styles.badge} ${styles[`status${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}`]}`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>

        <div className={styles.details}>
          <div className={styles.row}>
            <span className={styles.label}>Event</span>
            <span className={styles.value}>{booking.eventName}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Venue</span>
            <span className={styles.value}>{booking.venue}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Date & Time</span>
            <span className={styles.value}>{formatDate(booking.dateTime)}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Seats</span>
            <span className={styles.value}>{formatSeatNumbers(booking.seatNumbers)}</span>
          </div>
          {booking.totalPrice > 0 && (
            <div className={styles.row}>
              <span className={styles.label}>Total Amount</span>
              <span className={styles.value}>${booking.totalPrice.toFixed(2)}</span>
            </div>
          )}
          <div className={styles.row}>
            <span className={styles.label}>Booked On</span>
            <span className={styles.value}>{formatDate(booking.createdAt)}</span>
          </div>
          {booking.expiresAt && (
            <div className={styles.row}>
              <span className={styles.label}>Reservation Expires</span>
              <span className={styles.value}>{formatDate(booking.expiresAt)}</span>
            </div>
          )}
        </div>

        {booking.seats?.length > 0 && (
          <div className={styles.analytics}>
            <h3 className={styles.analyticsTitle}>Seat Analytics</h3>
            <ProgressBar
              label="Occupancy"
              value={occupancy}
              color={statusColors.booked}
            />
            <div className={styles.analyticsGrid}>
              <div className={styles.analyticsItem}>
                <span className={styles.analyticsValue}>{totalSeats}</span>
                <span className={styles.analyticsLabel}>Total Seats</span>
              </div>
              <div className={styles.analyticsItem}>
                <span className={styles.analyticsValue}>{bookedCount}</span>
                <span className={styles.analyticsLabel}>Booked</span>
              </div>
              <div className={styles.analyticsItem}>
                <span className={styles.analyticsValue}>{totalSeats - bookedCount}</span>
                <span className={styles.analyticsLabel}>Available</span>
              </div>
            </div>
          </div>
        )}

        <div className={styles.actions}>
          <Link to="/bookings" className={styles.secondaryBtn}>All Bookings</Link>
          {booking.status === 'booked' && (
            <button className={styles.primaryBtn} onClick={handleDownload} disabled={downloading}>
              {downloading ? 'Downloading...' : 'Download Receipt (PDF)'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
