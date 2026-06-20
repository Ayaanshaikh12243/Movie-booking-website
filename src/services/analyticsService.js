// Provides event analytics: seat occupancy, availability, reserved/booked counts, and fast-selling flags.
const Seat = require('../models/Seat');
const Event = require('../models/Event');

// Returns seat breakdown and occupancy percentage for a single event.
const getEventAnalytics = async (eventId) => {
  const seats = await Seat.find({ eventId });
  const total = seats.length;
  const available = seats.filter(s => s.status === 'available').length;
  const reserved = seats.filter(s => s.status === 'reserved').length;
  const booked = seats.filter(s => s.status === 'booked').length;
  const occupancy = total > 0 ? Math.round((booked / total) * 100) : 0;

  return { total, available, reserved, booked, occupancy };
};

// Returns analytics for every event, flagging fast-selling and low-availability events.
const getAllEventsAnalytics = async () => {
  const events = await Event.find().sort({ dateTime: 1 });
  const results = [];

  for (const event of events) {
    const analytics = await getEventAnalytics(event._id);
    results.push({
      _id: event._id,
      name: event.name,
      dateTime: event.dateTime,
      venue: event.venue,
      totalSeats: event.totalSeats,
      ...analytics,
      isFastSelling: analytics.occupancy >= 80,
      lowAvailability: analytics.available > 0 && analytics.available < 10,
      availableSeats: analytics.available,
    });
  }

  return results;
};

module.exports = { getEventAnalytics, getAllEventsAnalytics };
