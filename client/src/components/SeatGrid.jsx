// Interactive seat map grid. Groups seats into rows, shows categories (VIP/Premium/Regular),
// and allows selecting/deselecting seats. Includes a legend and a "Suggest Best Seats" button.
import { useMemo } from 'react';
import styles from './SeatGrid.module.css';

const SEATS_PER_ROW = 10;

// Main seat selection grid - renders rows of seats with click handlers and disabled states.
export default function SeatGrid({ seats = [], selectedSeats = [], onToggleSeat, onSuggestSeats, disabled = false }) {
  const rows = useMemo(() => {
    if (!seats.length) return [];
    const result = [];
    for (let i = 0; i < seats.length; i += SEATS_PER_ROW) {
      result.push(seats.slice(i, i + SEATS_PER_ROW));
    }
    return result;
  }, [seats]);

  if (!seats.length) {
    return (
      <div className={styles.empty}>
        <p>No seats available for this event.</p>
      </div>
    );
  }

  const getSeatClass = (seat) => {
    if (selectedSeats.includes(seat.seatNumber)) return styles.selected;
    if (seat.status === 'booked') return styles.booked;
    if (seat.status === 'reserved') return styles.reserved;
    if (seat.category === 'vip') return `${styles.available} ${styles.vip}`;
    if (seat.category === 'premium') return `${styles.available} ${styles.premium}`;
    return styles.available;
  };

  const getCatLabel = (cat) => {
    if (cat === 'vip') return 'VIP';
    if (cat === 'premium') return 'Premium';
    return 'Regular';
  };

  return (
    <div className={styles.wrapper}>
      {onSuggestSeats && !disabled && (
        <button className={styles.suggestBtn} onClick={onSuggestSeats} type="button">
          💡 Suggest Best Seats
        </button>
      )}
      <div className={styles.stage}>STAGE</div>
      <div className={styles.grid}>
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.row}>
            <span className={styles.rowLabel}>{String.fromCharCode(65 + rowIndex)}</span>
            <div className={styles.seats}>
              {row.map((seat) => {
                const isAvailable = seat.status === 'available';
                const isSelected = selectedSeats.includes(seat.seatNumber);
                const canInteract = isAvailable || isSelected;

                return (
                  <button
                    key={seat._id || seat.seatNumber}
                    className={`${styles.seat} ${getSeatClass(seat)}`}
                    onClick={() => canInteract && !disabled && onToggleSeat(seat.seatNumber)}
                    disabled={!canInteract || disabled}
                    title={
                      `${getCatLabel(seat.category)} - Seat ${seat.seatNumber}` +
                      (seat.status === 'booked' ? ' - Booked' : '') +
                      (seat.status === 'reserved' ? ' - Reserved' : '') +
                      (isSelected ? ' - Selected' : ' - Available')
                    }
                  >
                    {seat.seatNumber}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={`${styles.legendBox} ${styles.legendVip}`} />
          <span>VIP</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendBox} ${styles.legendPremium}`} />
          <span>Premium</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendBox} ${styles.legendRegular}`} />
          <span>Regular</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendBox} ${styles.legendAvailable}`} />
          <span>Available</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendBox} ${styles.legendSelected}`} />
          <span>Selected</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendBox} ${styles.legendReserved}`} />
          <span>Reserved</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendBox} ${styles.legendBooked}`} />
          <span>Booked</span>
        </div>
      </div>
    </div>
  );
}
