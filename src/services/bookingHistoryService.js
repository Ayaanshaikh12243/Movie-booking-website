// Retrieves a user's booking and reservation history, including seat details, status, and pricing.
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');

// Returns all reservations for a user with enriched event/seat data and computed status.
const getBookingHistory = async (userId) => {
  const reservations = await Reservation.find({ userId })
    .populate('eventId', 'name dateTime venue totalSeats')
    .sort({ createdAt: -1 })
    .lean();

  const now = new Date();

  const history = [];

  for (const res of reservations) {
    const seats = await Seat.find({
      eventId: res.eventId,
      seatNumber: { $in: res.seatNumbers },
    }).lean();

    const bookedSeats = seats.filter(s => s.status === 'booked');
    const totalPrice = bookedSeats.reduce((sum, s) => sum + (s.price || 0), 0);

    const isExpired = now > new Date(res.expiresAt);
    const hasBookedSeats = bookedSeats.length > 0;

    let status = 'reserved';
    if (isExpired && !hasBookedSeats) status = 'expired';
    if (hasBookedSeats) status = 'booked';

    history.push({
      _id: res._id,
      eventId: res.eventId,
      eventName: res.eventId?.name || 'Unknown Event',
      venue: res.eventId?.venue || '',
      dateTime: res.eventId?.dateTime || '',
      seatNumbers: res.seatNumbers,
      expiresAt: res.expiresAt,
      createdAt: res.createdAt,
      status,
      totalPrice,
      seats: seats.map(s => ({
        seatNumber: s.seatNumber,
        status: s.status,
        category: s.category,
        price: s.price,
      })),
    });
  }

  return history;
};

// Returns detailed info for a single reservation, including seat status and total price.
const getBookingDetail = async (userId, reservationId) => {
  const reservation = await Reservation.findOne({ _id: reservationId, userId })
    .populate('eventId', 'name dateTime venue totalSeats')
    .lean();

  if (!reservation) {
    throw new AppError('Booking not found.', 404);
  }

  const seats = await Seat.find({
    eventId: reservation.eventId,
    seatNumber: { $in: reservation.seatNumbers },
  }).lean();

  const bookedSeats = seats.filter(s => s.status === 'booked');
  const totalPrice = bookedSeats.reduce((sum, s) => sum + (s.price || 0), 0);

  const now = new Date();
  const isExpired = now > new Date(reservation.expiresAt);
  const hasBookedSeats = bookedSeats.length > 0;

  let status = 'reserved';
  if (isExpired && !hasBookedSeats) status = 'expired';
  if (hasBookedSeats) status = 'booked';

  return {
    _id: reservation._id,
    eventId: reservation.eventId,
    eventName: reservation.eventId?.name || 'Unknown Event',
    venue: reservation.eventId?.venue || '',
    dateTime: reservation.eventId?.dateTime || '',
    seatNumbers: reservation.seatNumbers,
    expiresAt: reservation.expiresAt,
    createdAt: reservation.createdAt,
    status,
    totalPrice,
    seats,
  };
};

module.exports = { getBookingHistory, getBookingDetail };
