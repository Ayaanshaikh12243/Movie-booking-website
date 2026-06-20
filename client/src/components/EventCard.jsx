// Displays a single event as a clickable card with date, time, venue, and occupancy bar.
// Shows "Fast Selling" and "Only X left" badges when relevant.
import { Link } from 'react-router-dom';
import { formatShortDate, formatTime } from '../utils/helpers';
import styles from './EventCard.module.css';

// Card component linking to the event detail page, showing event info and occupancy analytics.
export default function EventCard({ event, analytics }) {
  const occ = analytics?.occupancy ?? 0;
  const avail = analytics?.availableSeats ?? event.totalSeats;
  const isFastSelling = occ >= 80;
  const lowAvailability = avail > 0 && avail < 10;

  return (
    <Link to={`/events/${event._id}`} className={styles.card}>
      <div className={styles.badges}>
        {isFastSelling && <span className={styles.fastSelling}>🔥 Fast Selling</span>}
        {lowAvailability && <span className={styles.lowAvail}>⚠ Only {avail} left</span>}
      </div>
      <div className={styles.header}>
        <h3 className={styles.title}>{event.name}</h3>
        <span className={styles.seats}>{event.totalSeats} seats</span>
      </div>
      <div className={styles.details}>
        <div className={styles.detail}>
          <span className={styles.icon}>📅</span>
          <span>{formatShortDate(event.dateTime)}</span>
        </div>
        <div className={styles.detail}>
          <span className={styles.icon}>⏰</span>
          <span>{formatTime(event.dateTime)}</span>
        </div>
        <div className={styles.detail}>
          <span className={styles.icon}>📍</span>
          <span className={styles.venue}>{event.venue}</span>
        </div>
      </div>
      {analytics && (
        <div className={styles.occupancy}>
          <div className={styles.occupancyTrack}>
            <div
              className={styles.occupancyFill}
              style={{
                width: `${Math.min(100, occ)}%`,
                backgroundColor: occ >= 80 ? '#ef4444' : occ >= 50 ? '#f59e0b' : '#10b981',
              }}
            />
          </div>
          <span className={styles.occupancyText}>{occ}% occupied</span>
        </div>
      )}
    </Link>
  );
}
