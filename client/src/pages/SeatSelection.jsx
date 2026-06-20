// Seat selection page - displays an interactive seat grid for a specific event.
// Handles reserving seats, confirming bookings, and managing reservation expiry.
// Persists active reservations in sessionStorage so they survive page refresh.
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventAPI, reservationAPI, bookingAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { getErrorMessage, formatSeatNumbers } from '../utils/helpers';
import SeatGrid from '../components/SeatGrid';
import Timer from '../components/Timer';
import Loader from '../components/Loader';
import { SkeletonSeatGrid } from '../components/Skeleton';
import ExpiredModal from '../components/ExpiredModal';
import styles from './SeatSelection.module.css';

const STORAGE_KEY = 'activeReservation';

// Main component that renders the seat grid, timer, and reserve/confirm buttons.
export default function SeatSelection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showExpired, setShowExpired] = useState(false);

  const refreshSeats = useCallback(async () => {
    try {
      const res = await eventAPI.getSeats(id);
      setSeats(res.data);
    } catch {
      // silently fail
    }
  }, [id]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventRes, seatsRes] = await Promise.all([
          eventAPI.getById(id),
          eventAPI.getSeats(id),
        ]);
        setEvent(eventRes.data);
        setSeats(seatsRes.data);

        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed.eventId === id && new Date(parsed.expiresAt) > new Date()) {
              setReservation({ reservationId: parsed.reservationId, expiresAt: parsed.expiresAt });
              setSelectedSeats(parsed.seatNumbers);
            } else {
              sessionStorage.removeItem(STORAGE_KEY);
            }
          } catch {
            sessionStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch (err) {
        addToast(getErrorMessage(err), 'error');
        navigate('/', { replace: true });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, addToast, navigate]);

  const handleToggleSeat = useCallback((seatNumber) => {
    setSelectedSeats((prev) =>
      prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber]
    );
  }, []);

  const handleSuggestSeats = useCallback(() => {
    const available = seats.filter(s => s.status === 'available').sort((a, b) => a.seatNumber - b.seatNumber);
    if (available.length === 0) {
      addToast('No seats available.', 'warning');
      return;
    }
    const suggested = available.slice(0, Math.min(2, available.length)).map(s => s.seatNumber);
    setSelectedSeats(suggested);
    addToast(`Suggested seats: ${suggested.join(', ')}`, 'info');
  }, [seats, addToast]);

  const handleReserve = async () => {
    if (selectedSeats.length === 0) {
      addToast('Please select at least one seat.', 'warning');
      return;
    }
    setReserving(true);
    try {
      const res = await reservationAPI.reserve({ eventId: id, seatNumbers: selectedSeats });
      const data = res.data;
      const resData = { reservationId: data._id, expiresAt: data.expiresAt, eventId: id, seatNumbers: selectedSeats };
      setReservation(resData);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(resData));
      addToast('Seats reserved! You have 10 minutes to confirm.', 'success');
      await refreshSeats();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
      await refreshSeats();
    } finally {
      setReserving(false);
    }
  };

  const handleConfirm = async () => {
    if (!reservation) return;
    setConfirming(true);
    try {
      const res = await bookingAPI.confirm({ reservationId: reservation.reservationId });
      const data = res.data;
      addToast('Booking confirmed!', 'success');
      sessionStorage.removeItem(STORAGE_KEY);
      navigate('/booking/confirmation', {
        state: {
          eventName: event.name, venue: event.venue, dateTime: event.dateTime,
          seatNumbers: data.seatNumbers, totalPrice: data.totalPrice,
          reservationId: reservation.reservationId,
        },
        replace: true,
      });
    } catch (err) {
      const msg = getErrorMessage(err);
      addToast(msg, 'error');
      if (err.response?.status === 410 || msg.toLowerCase().includes('expired')) {
        sessionStorage.removeItem(STORAGE_KEY);
        setReservation(null);
        setSelectedSeats([]);
        setShowExpired(true);
        await refreshSeats();
      }
    } finally {
      setConfirming(false);
    }
  };

  const handleExpiry = async () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setReservation(null);
    setSelectedSeats([]);
    setShowExpired(true);
    await refreshSeats();
  };

  const handleCancelReservation = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setReservation(null);
    setSelectedSeats([]);
    addToast('Reservation cancelled.', 'info');
  };

  if (loading) return <Loader text="Loading seats..." />;
  if (!event) return null;

  return (
    <div className={styles.page}>
      <ExpiredModal show={showExpired} />
      <div className={styles.header}>
        <h1 className={styles.eventName}>{event.name}</h1>
        <p className={styles.eventMeta}>{event.venue}</p>
      </div>

      <div className={styles.gridSection}>
        <h2 className={styles.sectionTitle}>Select Your Seats</h2>
        {reservation && (
          <div className={styles.reservationBar}>
            <Timer expiresAt={reservation.expiresAt} onExpire={handleExpiry} />
            <span className={styles.reservedText}>{formatSeatNumbers(selectedSeats)} reserved</span>
            <button className={styles.cancelBtn} onClick={handleCancelReservation} disabled={confirming}>
              Cancel
            </button>
          </div>
        )}
        {loading ? (
          <SkeletonSeatGrid />
        ) : (
          <SeatGrid
            seats={seats}
            selectedSeats={selectedSeats}
            onToggleSeat={handleToggleSeat}
            onSuggestSeats={handleSuggestSeats}
            disabled={!!reservation}
          />
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.selectionInfo}>
          {selectedSeats.length > 0 ? (
            <p><strong>{selectedSeats.length}</strong> seat{selectedSeats.length !== 1 ? 's' : ''} selected: {formatSeatNumbers(selectedSeats)}</p>
          ) : (
            <p className={styles.hint}>Click on available seats to select them</p>
          )}
        </div>
        <div className={styles.actions}>
          {reservation ? (
            <button className={styles.confirmBtn} onClick={handleConfirm} disabled={confirming}>
              {confirming ? 'Confirming...' : 'Confirm Booking'}
            </button>
          ) : (
            <button className={styles.reserveBtn} onClick={handleReserve} disabled={reserving || selectedSeats.length === 0}>
              {reserving ? 'Reserving...' : 'Reserve Selected Seats'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
