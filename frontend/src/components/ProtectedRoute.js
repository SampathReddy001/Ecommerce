import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

/**
 * Protected Route
 * ─────────────────────────────────────────────────────────
 * Wraps routes that require authentication.
 * If user is not logged in, redirects to /login with the
 * intended destination saved in state (for redirect after login).
 *
 * Usage in App.js:
 *   <Route path="/orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show loading while checking auth state
  if (loading) return <Loading />;

  if (!isAuthenticated) {
    // Save the attempted URL for redirecting after login
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute;
