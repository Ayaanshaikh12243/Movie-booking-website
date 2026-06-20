// Vertical timeline showing recent user activity (reservations, bookings, cancellations, waitlist).
// Each entry displays an icon, type, event name, seat numbers, and timestamp.
import { formatShortDate, formatTime } from '../utils/helpers';
import styles from './ActivityTimeline.module.css';

const icons = {
  reservation: '📌',
  booking: '✅',
  cancellation: '❌',
  waitlist: '⏳',
};

// Renders a list of activity items in reverse-chronological order with icons and details.
export default function ActivityTimeline({ activities = [] }) {
  if (activities.length === 0) {
    return <p className={styles.empty}>No recent activity.</p>;
  }

  return (
    <div className={styles.timeline}>
      {activities.map((a) => (
        <div key={a._id} className={styles.item}>
          <div className={styles.dot}>{icons[a.type] || '📄'}</div>
          <div className={styles.content}>
            <p className={styles.text}>
              <strong>{a.type.charAt(0).toUpperCase() + a.type.slice(1)}</strong>
              {a.eventName && <> — {a.eventName}</>}
              {a.seatNumbers?.length > 0 && (
                <> — Seats {a.seatNumbers.sort((x, y) => x - y).join(', ')}</>
              )}
            </p>
            <p className={styles.time}>
              {formatShortDate(a.createdAt)} at {formatTime(a.createdAt)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
