// This file contains small utility functions used across the app for formatting and error handling.

// Format a date string into a long readable form like "Monday, January 1, 2026, 02:30 PM".
export const formatDate = (dateString) => {
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Format a date string into a short form like "Jan 1, 2026".
export const formatShortDate = (dateString) => {
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// Extract just the time portion from a date string, e.g. "02:30 PM".
export const formatTime = (dateString) => {
  const d = new Date(dateString);
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Turn an array of seat numbers into a display string like "Seats 1, 2, 3".
export const formatSeatNumbers = (seats) => {
  if (!seats || seats.length === 0) return '';
  if (seats.length === 1) return `Seat ${seats[0]}`;
  return `Seats ${seats.sort((a, b) => a - b).join(', ')}`;
};

// Extract a human-readable error message from an API error response or fall back to a generic message.
export const getErrorMessage = (error) => {
  if (error.response?.data?.error) return error.response.data.error;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.message) return error.message;
  return 'Something went wrong. Please try again.';
};
