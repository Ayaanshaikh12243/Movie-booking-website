// Defines every route in the app. Public routes (event list, login, register) are open;
// booking, dashboard, and seat-selection pages are wrapped in ProtectedRoute to require login.

import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import Login from '../pages/Login';
import Register from '../pages/Register';
import EventList from '../pages/EventList';
import EventDetail from '../pages/EventDetail';
import SeatSelection from '../pages/SeatSelection';
import BookingConfirmation from '../pages/BookingConfirmation';
import Dashboard from '../pages/Dashboard';
import BookingHistory from '../pages/BookingHistory';
import BookingDetail from '../pages/BookingDetail';

// Component that renders the route configuration. Any unknown path redirects to home.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<EventList />} />
      <Route path="/events/:id" element={<EventDetail />} />
      <Route
        path="/events/:id/seats"
        element={
          <ProtectedRoute>
            <SeatSelection />
          </ProtectedRoute>
        }
      />
      <Route
        path="/booking/confirmation"
        element={
          <ProtectedRoute>
            <BookingConfirmation />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <BookingHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings/:id"
        element={
          <ProtectedRoute>
            <BookingDetail />
          </ProtectedRoute>
        }
      />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
