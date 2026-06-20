# Event Ticket Booking System

A full-stack event ticket booking platform with authentication, real-time seat reservation, dashboard analytics, waitlist management, and PDF receipt generation.

---

## Features

- **Authentication** – Register and login with JWT-based Bearer tokens; passwords hashed with bcrypt (salt rounds = 12).
- **Event Listing** – Browse upcoming events sorted by date; fetch individual event details and seat layout.
- **Seat Reservation** – Select one or more seats per event; seats are locked for a configurable TTL (default 10 minutes).
- **Booking Confirmation** – Convert a valid reservation into a confirmed booking before the timer expires.
- **Countdown Timer** – Each reservation carries an `expiresAt` timestamp; a cron job releases expired seats every minute.
- **Double Booking Prevention** – MongoDB transactions lock seat documents during reservation and booking, preventing concurrent users from claiming the same seat.
- **Dashboard** – User dashboard with stats (active reservations, total bookings, total spent, upcoming events) and recent activity timeline.
- **Booking History** – View all past and current bookings with status tracking (reserved / booked / expired) and seat-level details.
- **Analytics & Insights** – Per-event and global analytics: occupancy rate, fast-selling flags, low availability detection.
- **Waitlist** – Join a waitlist for sold-out events; duplicate entries are prevented.
- **PDF Receipt Generation** – Download a formatted PDF receipt for any confirmed booking.
- **Activity Logging** – Every user action (reserve, book, cancel, waitlist) is logged and visible on the dashboard.
- **Rate Limiting** – Auth endpoints (20 req / 15 min) and general API (100 req / 15 min) protected.
- **Dark Mode** – Toggle between light and dark themes; preference persisted in localStorage.
- **Toast Notifications** – Non-blocking toast messages for success, error, and info feedback.
- **Skeleton Loading** – Loading placeholders for a smooth UX during data fetching.

---

## Tech Stack

**Backend**
| Layer       | Technology        |
|-------------|-------------------|
| Runtime     | Node.js           |
| Framework   | Express           |
| Database    | MongoDB           |
| ODM         | Mongoose          |
| Auth        | jsonwebtoken + bcrypt |
| Validation  | express-validator |
| Security    | helmet, cors, express-rate-limit |
| Logging     | morgan            |
| PDF         | pdfkit            |
| Scheduling  | node-cron         |

**Frontend**
| Layer       | Technology     |
|-------------|----------------|
| Framework   | React 18       |
| Build Tool  | Vite           |
| Routing     | react-router-dom |
| HTTP Client | Axios          |
| PDF         | jspdf + jspdf-autotable |
| Styling     | CSS Modules    |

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
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` requests to the backend at `http://localhost:3000`.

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
| `NODE_ENV`                | —        | Controls error verbosity & log format  |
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

Response: `{ "success": true, "message": "OK", "data": { "status": "ok", "timestamp": "..." } }`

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
  "success": true,
  "message": "Success",
  "data": {
    "user": { "_id": "...", "name": "John Doe", "email": "john@example.com" },
    "token": "eyJhbGci..."
  }
}
```

### Events

```
GET /api/events              → list all events (sorted by date)
GET /api/events/:id           → get a single event with seat summary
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

### Dashboard (requires Bearer token)

```
GET /api/dashboard
Authorization: Bearer <token>
```

Returns stats (active reservations, total bookings, total spent, upcoming events), recent activities, and upcoming events.

### Booking History (requires Bearer token)

```
GET /api/bookings/history           → list all bookings with status
GET /api/bookings/history/:id        → get booking detail with seats
GET /api/bookings/history/:id/receipt → download PDF receipt
```

### Analytics

```
GET /api/analytics             → global occupancy & fast-selling flags
GET /api/analytics/:id          → per-event breakdown (total, available, reserved, booked, occupancy %)
```

### Waitlist

```
POST /api/waitlist
```

**Body:**
```json
{
  "email": "user@example.com",
  "eventId": "64f..."
}
```

---

## Assumptions

1. **Seats are pre-created** – The seed script generates a fixed set of seats per event. Users may only reserve seats that already exist.
2. **One user, multiple reservations** – A user can hold reservations across different events simultaneously.
3. **No payment gateway** – Booking confirmation is a logical operation; no real payment is processed.
4. **Server-reliable clock** – Reservation expiry is evaluated server-side; client-side countdowns are purely cosmetic.
5. **Price per seat** – Each seat may carry an individual price (defaults to 0 in the seed); total amount is computed by summing seat prices.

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

Double booking is prevented at three levels:

1. **Transactional isolation** – Both `reservationService.reserveSeats` and `bookingService.confirmBooking` run inside MongoDB transactions. The transaction acquires the necessary locks on the Seat documents, so concurrent operations are serialized.

2. **State validation before write** – Before updating a seat's status, the service explicitly checks that all target seats are currently `available` (during reservation) or `reserved` (during confirmation). If any seat is in an unexpected state, the operation aborts with a meaningful error.

3. **Cron-based reconciliation** – A node-cron job runs every minute, finds expired reservations, and atomically releases their seats back to `available` within a transaction.

### How reservation expiry works

Each reservation document carries an `expiresAt` field set to `Date.now() + RESERVATION_TTL_MS`. The Reservation model defines a **MongoDB TTL index** on `expiresAt`:

```javascript
reservationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

In addition to the TTL index, a **cron job** (`src/jobs/cron.js`) runs every minute and explicitly releases seats whose reservations have expired:

```javascript
const expired = await Reservation.find({ expiresAt: { $lte: now } }).lean();
// Atomically release seats back to 'available'
```

When a user attempts to confirm a booking, the `bookingService` also performs an explicit expiry check, releasing seats and deleting the reservation if expired:

```javascript
if (new Date() > reservation.expiresAt) {
  await Seat.updateMany(..., { status: 'available' }, { session });
  await Reservation.findByIdAndDelete(reservationId).session(session);
  throw new AppError('Reservation has expired. Please reserve again.', 410);
}
```

This triple approach (TTL index + cron job + explicit check) guarantees expired reservations are cleaned up promptly and never confirmed.

---

## Folder Structure

```
event-booking-system/
│
├── .env                         # Environment variables
├── .gitignore
├── package.json                 # Backend dependencies & scripts
│
├── scripts/
│   └── seed.js                  # Seeds events + seats into MongoDB
│
├── src/                         # Backend source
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
│   │   ├── Reservation.js       # Reservation schema (+ TTL index)
│   │   ├── Waitlist.js          # Waitlist schema (email, eventId)
│   │   └── Activity.js          # Activity log schema (userId, type, eventId)
│   │
│   ├── routes/
│   │   ├── auth.js              # POST /register, /login
│   │   ├── events.js            # GET /, /:id
│   │   ├── reservations.js      # POST /
│   │   ├── bookings.js          # POST /
│   │   ├── dashboard.js         # GET /
│   │   ├── bookingsHistory.js   # GET /, /:id, /:id/receipt
│   │   ├── analytics.js         # GET /, /:id
│   │   └── waitlist.js          # POST /
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── reservationController.js
│   │   ├── bookingController.js
│   │   ├── dashboardController.js
│   │   ├── bookingHistoryController.js
│   │   ├── analyticsController.js
│   │   ├── receiptController.js
│   │   └── waitlistController.js
│   │
│   ├── services/
│   │   ├── authService.js        # Register, login, JWT generation
│   │   ├── eventService.js       # List / get events
│   │   ├── seatService.js        # Get seats by event
│   │   ├── reservationService.js # Transactional seat reservation
│   │   ├── bookingService.js     # Transactional booking confirmation
│   │   ├── dashboardService.js   # User dashboard aggregations
│   │   ├── bookingHistoryService.js # Booking history with status derivation
│   │   ├── analyticsService.js   # Occupancy & event insights
│   │   ├── receiptService.js     # PDF receipt generation (pdfkit)
│   │   ├── waitlistService.js    # Waitlist join & count
│   │   └── activityService.js    # Activity logging & retrieval
│   │
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   ├── validate.js          # express-validator error handler
│   │   ├── errorHandler.js      # Global error handler
│   │   ├── rateLimiter.js       # Auth & API rate limiters
│   │   └── requestLogger.js     # Morgan HTTP logger
│   │
│   ├── jobs/
│   │   └── cron.js              # Expiry cleanup cron (every minute)
│   │
│   └── utils/
│       ├── AppError.js          # Custom error class
│       └── response.js          # Standardised JSON response helpers
│
├── client/                      # Frontend source
│   ├── package.json             # Frontend dependencies
│   ├── vite.config.js           # Vite config + API proxy
│   ├── index.html
│   │
│   └── src/
│       ├── main.jsx             # React entry point
│       ├── App.jsx              # Layout: Navbar + Routes + Toast
│       ├── index.css            # Global styles
│       │
│       ├── routes/
│       │   └── AppRoutes.jsx    # Route definitions (public + protected)
│       │
│       ├── context/
│       │   ├── AuthContext.jsx  # User auth state (login, logout, JWT)
│       │   ├── ThemeContext.jsx # Dark/light mode toggle
│       │   └── ToastContext.jsx # Toast notification queue
│       │
│       ├── hooks/
│       │   ├── useAuth.js       # Shorthand for AuthContext
│       │   ├── useTheme.js      # Shorthand for ThemeContext
│       │   └── useToast.js      # Shorthand for ToastContext
│       │
│       ├── services/
│       │   └── api.js           # Axios instance + all API functions
│       │
│       ├── utils/
│       │   └── helpers.js       # Date formatting, error parsing
│       │
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── EventList.jsx
│       │   ├── EventDetail.jsx
│       │   ├── SeatSelection.jsx
│       │   ├── BookingConfirmation.jsx
│       │   ├── Dashboard.jsx
│       │   ├── BookingHistory.jsx
│       │   └── BookingDetail.jsx
│       │
│       └── components/
│           ├── Navbar.jsx
│           ├── ProtectedRoute.jsx
│           ├── EventCard.jsx
│           ├── SeatGrid.jsx
│           ├── Timer.jsx
│           ├── Toast.jsx
│           ├── Loader.jsx
│           ├── Skeleton.jsx
│           ├── EmptyState.jsx
│           ├── DarkModeToggle.jsx
│           ├── ActivityTimeline.jsx
│           ├── ProgressBar.jsx
│           └── ExpiredModal.jsx
```

---

## Future Improvements

- **Payment Integration** – Add Stripe / Razorpay for real payment processing before booking confirmation.
- **Email Notifications** – Send confirmation emails (and reminders for expiring reservations) via Nodemailer or SendGrid.
- **Pagination & Filtering** – Add query params (`?page=1&limit=20`, `?venue=...`, `?date=...`) to events and booking history endpoints.
- **Refresh Tokens** – Issue short-lived access tokens + long-lived refresh tokens for better security.
- **Cancellation / Refund** – Allow users to cancel bookings and release seats with optional refund flow.
- **Admin Panel** – CRUD endpoints for managing events, viewing all bookings, and overriding reservations.
- **Docker Compose** – Containerise the API + MongoDB + frontend for one-command local development.
- **E2E Tests** – Add Cypress or Playwright tests that exercise the full reserve → countdown → book flow.
- **WebSocket Seat Updates** – Push real-time seat availability changes to connected clients during the reservation window.
- **Multiple Event Categories** – Support tiered seating (VIP, Standard, Economy) with different pricing.

---

## Screenshots

> *Screenshots will be added here once the UI is finalised.*

| Page | Description |
|------|-------------|
| Event List | Browse all upcoming events with dates and venues |
| Event Detail | View event info and seat layout |
| Seat Selection | Interactive seat grid with availability colouring |
| Booking Confirmation | Countdown timer + confirm/cancel actions |
| Dashboard | Stats cards, activity timeline, upcoming events |
| Booking History | List of past/current bookings with status badges |
| Booking Detail | Seat-level details and PDF receipt download |
| Login / Register | Auth forms with validation feedback |
| Dark Mode | Full application dark theme |
| Receipt PDF | Generated PDF receipt preview |

---

## License

MIT
