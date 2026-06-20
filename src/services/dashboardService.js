// Aggregates user-specific stats, upcoming events, recent activity, and total spending for the dashboard.
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Event = require('../models/Event');
const Reservation = require('../models/Reservation');
const Activity = require('../models/Activity');

// Builds the dashboard data: reservation stats, recent activity, and upcoming events for the user.
const getDashboard = async (userId) => {
  const now = new Date();

  const reservations = await Reservation.find({ userId }).populate('eventId', 'name dateTime venue').lean();

  const activeReservations = reservations.filter(r => new Date(r.expiresAt) > now);

  const events = await Event.find().lean();
  const eventIds = events.map(e => e._id);

  const seats = await Seat.find({ eventId: { $in: eventIds } }).lean();

  const userReservedSeats = reservations.flatMap(r => r.seatNumbers);
  const userReservedEventIds = reservations.map(r => r.eventId.toString());

  const userBookedSeats = [];
  for (const seat of seats) {
    if (seat.status === 'booked' && userReservedEventIds.includes(seat.eventId.toString()) && userReservedSeats.includes(seat.seatNumber)) {
      userBookedSeats.push(seat);
    }
  }

  const pastBookings = reservations.filter(r => new Date(r.expiresAt) <= now);
  const upcomingEvents = events.filter(e => new Date(e.dateTime) > now).slice(0, 5);

  const activities = await Activity.find({ userId }).sort({ createdAt: -1 }).limit(10).lean();

  const totalSpent = seats
    .filter(s => s.status === 'booked')
    .reduce((sum, s) => sum + (s.price || 0), 0);

  return {
    stats: {
      totalReservations: reservations.length,
      activeReservations: activeReservations.length,
      totalBookings: pastBookings.length,
      totalSpent,
      upcomingEvents: upcomingEvents.length,
    },
    activities,
    upcomingEvents: upcomingEvents.slice(0, 3),
  };
};

module.exports = { getDashboard };
