# Event Ticket Booking System

A production-ready backend API for reserving and booking event tickets with double-booking prevention, countdown-based reservation expiry, and transactional consistency.

---

## Features

- **Authentication** – Register and login with JWT-based Bearer tokens; passwords hashed with bcrypt (salt rounds = 12).
- **Event Listing** – Browse upcoming events sorted by date; fetch individual event details.
- **Seat Reservation** – Select one or more seats per event; seats are locked for a configurable TTL (default 10 minutes).
- **Booking Confirmation** – Convert a valid reservation into a confirmed booking before the timer expires.
- **Countdown Timer** – Each reservation carries an `expiresAt` timestamp; MongoDB TTL index auto-deletes expired reservations.
- **Double Booking Prevention** – MongoDB transactions lock seat documents during reservation and booking, preventing concurrent users from claiming the same seat.

---

## Tech Stack

**Backend**
| Layer       | Technology |
|-------------|------------|
| Runtime     | Node.js    |
| Framework   | Express    |
| Database    | MongoDB    |
| ODM         | Mongoose   |
| Auth        | jsonwebtoken + bcrypt |
| Validation  | express-validator |
| Security    | helmet, cors |

**Frontend** (planned / separate repository)
| Layer       | Technology |
|-------------|------------|
| Framework   | React      |
| HTTP Client | Axios      |

---

## Installation

### Prerequisites

- Node.js >= 18
- MongoDB >= 6.0 (running locally or via cloud, e.g. MongoDB Atlas)

### Backend setup

```bash
# Clone the repository
git clone https://github.com/your-org/event-booking-system.git
cd event-booking-system

# Install dependencies
npm install

# Seed the database with sample events and seats
npm run seed

# Start in development mode (with auto-restart)
npm run dev
```

### Frontend setup

```bash
# Navigate to the frontend directory
cd client

# Install dependencies
npm install

# Start the development server
npm start
```

### Environment variables

Create a `.env` file in the project root:

```env
PORT=3000
NODE_ENV=development

MONGODB_URI=mongodb://localhost:27017/event-booking

JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

RESERVATION_TTL_MINUTES=10
```

| Variable                  | Default  | Description                            |
|---------------------------|----------|----------------------------------------|
| `PORT`                    | `3000`   | Server port                            |
| `NODE_ENV`                | —        | Controls error verbosity               |
| `MONGODB_URI`             | —        | MongoDB connection string              |
| `JWT_SECRET`              | —        | Secret key for signing JWTs            |
| `JWT_EXPIRES_IN`          | `7d`     | JWT lifetime (e.g. `7d`, `1h`)        |
| `RESERVATION_TTL_MINUTES` | `10`     | How long a reservation is held (min)   |

---

## API Documentation

### Health Check

```
GET /api/health
```

Response: `{ "status": "ok", "timestamp": "2026-06-20T..." }`

### Authentication

```
POST /api/auth/register
POST /api/auth/login
```

**Body** (both endpoints):
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response** (both):
```json
{
  "user": { "_id": "...", "name": "John Doe", "email": "john@example.com" },
  "token": "eyJhbGci..."
}
```

### Events

```
GET /api/events              → list all events (sorted by date)
GET /api/events/:id           → get a single event
```

### Reservation (requires Bearer token)

```
POST /api/reserve
Authorization: Bearer <token>
```

**Body:**
```json
{
  "eventId": "64f...",
  "seatNumbers": [1, 2, 3]
}
```

**Response:**
```json
{
  "_id": "reservation-id",
  "userId": "...",
  "eventId": "...",
  "seatNumbers": [1, 2, 3],
  "expiresAt": "2026-06-20T12:10:00.000Z"
}
```

### Booking Confirmation (requires Bearer token)

```
POST /api/bookings
Authorization: Bearer <token>
```

**Body:**
```json
{
  "reservationId": "64f..."
}
```

**Response:**
```json
{
  "message": "Booking confirmed successfully.",
  "seatNumbers": [1, 2, 3]
}
```

---

## Assumptions

1. **Seats are pre-created** – The seed script generates a fixed set of seats per event. Users may only reserve seats that already exist.
2. **One user, one reservation** – A user can hold multiple reservations simultaneously across different events.
3. **No payment gateway** – Booking confirmation is a logical operation; no real payment is processed.
4. **Frontend is separate** – The API is fully headless; a React frontend (or any client) consumes it via HTTP.
5. **Server-reliable clock** – Reservation expiry is evaluated server-side; client-side countdowns are purely cosmetic.

---

## Design Decisions

### Why MongoDB transactions were used

The seat reservation and booking confirmation flows involve multiple document reads and writes (check seat status → update seat status → create/delete reservation). Without a transaction, a race condition could occur:

1. User A checks seat 5 → finds it `available`.
2. User B checks seat 5 → finds it `available`.
3. User A marks seat 5 → `reserved`.
4. User B marks seat 5 → `reserved`.

Both succeed, and seat 5 is double-booked. By wrapping the entire operation in a **MongoDB multi-document ACID transaction**, the reads and writes are isolated. If two users attempt to reserve the same seat simultaneously, the second transaction sees the updated status from the first and fails with a `409 Conflict`.

```javascript
const session = await mongoose.startSession();
session.startTransaction();
// ... all queries use .session(session)
await session.commitTransaction();
```

### How double booking is prevented

Double booking is prevented at two levels:

1. **Transactional isolation** – As described above, both `reservationService.reserveSeats` and `bookingService.confirmBooking` run inside MongoDB transactions. The transaction acquires the necessary locks on the Seat documents, so concurrent operations are serialized.

2. **State validation before write** – Before updating a seat's status, the service explicitly checks that all target seats are currently `available` (during reservation) or `reserved` (during confirmation). If any seat is in an unexpected state, the operation aborts with a meaningful error.

```javascript
const unavailable = seats.filter(
  (s) => s.status === 'reserved' || s.status === 'booked'
);
if (unavailable.length > 0) {
  throw new AppError(`Seats already taken: ${numbers}`, 409);
}
```

### How reservation expiry works

Each reservation document carries an `expiresAt` field set to `Date.now() + RESERVATION_TTL_MS`. The Reservation model defines a **MongoDB TTL index** on `expiresAt`:

```javascript
reservationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

MongoDB's background TTL monitor automatically deletes documents whose `expiresAt` has passed. Additionally, when a user attempts to confirm a booking, the `bookingService` performs an explicit expiry check:

```javascript
if (new Date() > reservation.expiresAt) {
  // Release seats back to 'available'
  await Seat.updateMany(..., { status: 'available' }, { session });
  await Reservation.findByIdAndDelete(reservationId).session(session);
  throw new AppError('Reservation has expired. Please reserve again.', 410);
}
```

This dual approach ensures expired reservations are cleaned up automatically *and* handled gracefully during the booking flow.

---

## Folder Structure

```
event-booking-system/
│
├── .env                         # Environment variables
├── .gitignore
├── package.json
│
├── scripts/
│   └── seed.js                  # Seeds events + seats into MongoDB
│
├── src/
│   ├── server.js                # Entry point
│   ├── app.js                   # Express configuration + route mounting
│   │
│   ├── config/
│   │   └── db.js                # Mongoose connection
│   │
│   ├── models/
│   │   ├── User.js              # User schema (name, email, password)
│   │   ├── Event.js             # Event schema (name, date, venue, seats)
│   │   ├── Seat.js              # Seat schema (eventId, seatNumber, status)
│   │   └── Reservation.js       # Reservation schema (+ TTL index)
│   │
│   ├── routes/
│   │   ├── auth.js              # POST /register, /login
│   │   ├── events.js            # GET /, /:id
│   │   ├── reservations.js      # POST /
│   │   └── bookings.js          # POST /
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── reservationController.js
│   │   └── bookingController.js
│   │
│   ├── services/
│   │   ├── authService.js       # Business logic: register, login, JWT
│   │   ├── eventService.js      # Business logic: list / get events
│   │   ├── reservationService.js # Transactional seat reservation
│   │   └── bookingService.js    # Transactional booking confirmation
│   │
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   ├── validate.js          # express-validator error handler
│   │   └── errorHandler.js      # Global error handler
│   │
│   └── utils/
│       └── AppError.js          # Custom error class
```

---

## Future Improvements

- **Payment Integration** – Add Stripe / Razorpay for real payment processing before booking confirmation.
- **Email Notifications** – Send confirmation emails (and reminders for expiring reservations) via Nodemailer or SendGrid.
- **Pagination & Filtering** – Add query params (`?page=1&limit=20`, `?venue=...`) to the events endpoint.
- **Rate Limiting** – Protect auth and reservation endpoints with `express-rate-limit`.
- **Refresh Tokens** – Issue short-lived access tokens + long-lived refresh tokens for better security.
- **Cancellation / Refund** – Allow users to cancel bookings and release seats.
- **Admin Panel** – CRUD endpoints for managing events, viewing all bookings, and overriding reservations.
- **Docker Compose** – Containerise the API + MongoDB for one-command local development.
- **E2E Tests** – Add Cypress or Playwright tests that exercise the full reserve → countdown → book flow.
- **WebSocket Seat Updates** – Push real-time seat availability changes to connected clients during the reservation window.

---

## Screenshots

> *Screenshots will be added once the frontend is implemented and integrated with the API.*

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Health check response |
| `POST /api/auth/register` | User registration request/response |
| `POST /api/auth/login` | Login request with JWT response |
| `GET /api/events` | List of events in JSON |
| `POST /api/reserve` | Seat reservation with `expiresAt` |
| `POST /api/bookings` | Confirmed booking response |
| `409 Conflict` | Double-booking prevention error |
| `410 Gone` | Expired reservation error |

---

## License

MIT
