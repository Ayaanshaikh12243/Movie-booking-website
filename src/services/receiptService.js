// Generates a PDF booking receipt with event details, seat numbers, and total amount.
const PDFDocument = require('pdfkit');

// Builds a PDF receipt as a Buffer using PDFKit with styled layout and event/booking details.
const generateReceiptPDF = ({ bookingId, eventName, venue, dateTime, seatNumbers, totalAmount, bookingDate, userName }) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      doc.fontSize(24).font('Helvetica-Bold').text('BOOKING RECEIPT', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').fillColor('#666')
        .text('Event Ticket Booking System', { align: 'center' });
      doc.moveDown(1.5);

      doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#ddd').stroke();
      doc.moveDown(1);

      doc.fontSize(11).font('Helvetica').fillColor('#333');

      const leftX = 50;
      const rightX = 300;
      let y = doc.y;

      const field = (label, value, x, yPos) => {
        doc.font('Helvetica-Bold').text(label, x, yPos);
        doc.font('Helvetica').text(String(value), x + 100, yPos);
        return doc.y + 8;
      };

      y = field('Booking ID:', bookingId, leftX, y);
      y = field('Date:', new Date(bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), leftX, y);
      y += 10;

      doc.moveTo(50, y).lineTo(545, y).strokeColor('#eee').stroke();
      y += 10;

      y = field('Event:', eventName, leftX, y);
      y = field('Venue:', venue, leftX, y);
      y = field('Date & Time:', new Date(dateTime).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' }), leftX, y);
      y = field('Customer:', userName, leftX, y);
      y += 10;

      doc.moveTo(50, y).lineTo(545, y).strokeColor('#eee').stroke();
      y += 10;

      doc.font('Helvetica-Bold').text('Seat Details', leftX, y);
      y += 20;

      const seatList = Array.isArray(seatNumbers) ? seatNumbers.sort((a, b) => a - b) : [];
      doc.font('Helvetica').text(seatList.map(s => `Seat ${s}`).join(', '), leftX, y);
      y += 25;

      doc.moveTo(50, y).lineTo(545, y).strokeColor('#eee').stroke();
      y += 15;

      doc.font('Helvetica-Bold').fontSize(14).fillColor('#4f46e5')
        .text(`Total Amount: $${(totalAmount || 0).toFixed(2)}`, leftX, y);
      y += 30;

      doc.moveTo(50, y).lineTo(545, y).strokeColor('#ddd').stroke();
      doc.moveDown(1.5);

      doc.fontSize(9).fillColor('#999').text('Thank you for your booking!', { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { generateReceiptPDF };
