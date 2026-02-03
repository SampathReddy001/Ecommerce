import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

/**
 * Navbar Component
 * ─────────────────────────────────────────────────────────
 * Responsive Bootstrap navbar that adapts based on auth state:
 * - Guest: shows Login / Register links
 * - User: shows profile dropdown + cart + "Become a Seller" link
 * - Seller: shows seller dropdown
 * - Admin: shows admin dropdown
 */
const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isSeller, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container">
        {/* Brand */}
        <Link className="navbar-brand" to="/">
          <i className="bi bi-shop me-2"></i>ShopHub
        </Link>

        {/* Mobile toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar content */}
        <div className="collapse navbar-collapse" id="navbarMain">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Products
              </Link>
            </li>
          </ul>

          <ul className="navbar-nav">
            {/* Cart - always visible */}
            <li className="nav-item">
              <Link className="nav-link position-relative" to="/cart">
                <i className="bi bi-cart3 fs-5"></i>
                {cartCount > 0 && (
                  <span className="badge rounded-pill bg-danger cart-badge">
                    {cartCount}
                  </span>
                )}
              </Link>
            </li>

            {isAuthenticated ? (
              <>
                {/* Seller Dropdown */}
                {isSeller && (
                  <li className="nav-item dropdown">
                    <button
                      className="nav-link dropdown-toggle btn btn-link"
                      data-bs-toggle="dropdown"
                    >
                      <i className="bi bi-shop me-1"></i>Seller
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end">
                      <li>
                        <Link className="dropdown-item" to="/seller/dashboard">
                          <i className="bi bi-speedometer2 me-2"></i>Dashboard
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/seller/products">
                          <i className="bi bi-box-seam me-2"></i>My Products
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/seller/products/new">
                          <i className="bi bi-plus-lg me-2"></i>Add Product
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/seller/orders">
                          <i className="bi bi-bag-check me-2"></i>My Sales
                        </Link>
                      </li>
                    </ul>
                  </li>
                )}

                {/* Admin Dropdown */}
                {isAdmin && (
                  <li className="nav-item dropdown">
                    <button
                      className="nav-link dropdown-toggle btn btn-link"
                      data-bs-toggle="dropdown"
                    >
                      <i className="bi bi-shield-lock me-1"></i>Admin
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end">
                      <li>
                        <Link className="dropdown-item" to="/admin/dashboard">
                          <i className="bi bi-speedometer2 me-2"></i>Dashboard
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/admin/products">
                          <i className="bi bi-box-seam me-2"></i>All Products
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/admin/orders">
                          <i className="bi bi-receipt me-2"></i>All Orders
                        </Link>
                      </li>
                    </ul>
                  </li>
                )}

                {/* User Dropdown */}
                <li className="nav-item dropdown">
                  <button
                    className="nav-link dropdown-toggle btn btn-link"
                    data-bs-toggle="dropdown"
                  >
                    <i className="bi bi-person-circle me-1"></i>
                    {user?.name}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <Link className="dropdown-item" to="/profile">
                        <i className="bi bi-person me-2"></i>Profile
                      </Link>
                    </li>
                    <li>
                      <Link className="dropdown-item" to="/orders">
                        <i className="bi bi-bag me-2"></i>My Orders
                      </Link>
                    </li>
                    {!isSeller && (
                      <>
                        <li><hr className="dropdown-divider" /></li>
                        <li>
                          <Link className="dropdown-item text-primary" to="/become-seller">
                            <i className="bi bi-shop me-2"></i>Become a Seller
                          </Link>
                        </li>
                      </>
                    )}
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2"></i>Logout
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">Login</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/register">Register</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
