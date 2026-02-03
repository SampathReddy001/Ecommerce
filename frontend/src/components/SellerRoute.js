import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

/**
 * Seller Route
 * ─────────────────────────────────────────────────────────
 * Protects routes that require seller privileges.
 * Sellers and admins can access. Regular users are redirected.
 */
const SellerRoute = ({ children }) => {
  const { isAuthenticated, isSeller, loading } = useAuth();

  if (loading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isSeller) return <Navigate to="/become-seller" replace />;

  return children;
};

export default SellerRoute;
