// Generates and downloads a PDF receipt for a confirmed booking.
// Validates ownership, fetches event/seat data, and produces the PDF.
const receiptService = require('../services/receiptService');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');

// Downloads a PDF receipt for a booking, accessible only by the booking's owner.
const downloadReceipt = async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne({ _id: req.params.id, userId: req.user._id }).lean();
    if (!reservation) throw new AppError('Booking not found.', 404);

    const event = await Event.findById(reservation.eventId).lean();
    if (!event) throw new AppError('Event not found.', 404);

    const seats = await Seat.find({
      eventId: reservation.eventId,
      seatNumber: { $in: reservation.seatNumbers },
    }).lean();

    const totalAmount = seats.reduce((sum, s) => sum + (s.price || 0), 0);

    const pdfBuffer = await receiptService.generateReceiptPDF({
      bookingId: reservation._id.toString(),
      eventName: event.name,
      venue: event.venue,
      dateTime: event.dateTime,
      seatNumbers: reservation.seatNumbers,
      totalAmount,
      bookingDate: reservation.createdAt,
      userName: req.user.name,
    });

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="receipt-${reservation._id}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
};

module.exports = { downloadReceipt };
