// Event list page - displays all events with search and filter controls.
// Fetches events and analytics data on mount, shows skeleton loading state.
// Renders a grid of EventCard components or an EmptyState when no events match.
import { useState, useEffect, useCallback } from 'react';
import { eventAPI, analyticsAPI } from '../services/api';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import { SkeletonCard } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import { useToast } from '../hooks/useToast';
import { getErrorMessage } from '../utils/helpers';
import styles from './EventList.module.css';

// Main component that renders the search bar, filter dropdown, and event grid.
export default function EventList() {
  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const { addToast } = useToast();

  const fetchEvents = useCallback(async (searchVal, filterVal) => {
    setLoading(true);
    try {
      const params = {};
      if (searchVal) params.search = searchVal;
      if (filterVal) params.filter = filterVal;
      const res = await eventAPI.getAll(params);
      setEvents(res.data || []);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await analyticsAPI.getAll();
      setAnalytics(res.data || []);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchEvents(search, filter);
    fetchAnalytics();
  }, [search, filter, fetchEvents, fetchAnalytics]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(search, filter);
  };

  const getAnalyticsForEvent = (eventId) => {
    return analytics.find(a => a._id === eventId);
  };

  if (loading && events.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <h1 className={styles.title}>Events</h1>
          <p className={styles.subtitle}>Find and book tickets for your favorite events</p>
        </div>
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Events</h1>
        <p className={styles.subtitle}>Find and book tickets for your favorite events</p>
      </div>

      <div className={styles.controls}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by event name or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className={styles.searchBtn}>Search</button>
        </form>
        <select
          className={styles.filterSelect}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All Events</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No Events Found"
          message={search ? 'Try a different search term or filter.' : 'No events available at the moment.'}
          actionLabel={search ? 'Clear Search' : undefined}
          actionTo={undefined}
        />
      ) : (
        <div className={styles.grid}>
          {events.map((event) => {
            const anal = getAnalyticsForEvent(event._id);
            return (
              <EventCard key={event._id} event={event} analytics={anal} />
            );
          })}
        </div>
      )}
    </div>
  );
}
