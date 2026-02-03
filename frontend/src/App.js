import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import SellerRoute from './components/SellerRoute';

// Public pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Shop from './pages/Shop';

// Protected pages (logged-in users)
import Checkout from './pages/Checkout';
import OrderHistory from './pages/OrderHistory';
import OrderDetails from './pages/OrderDetails';
import Profile from './pages/Profile';
import BecomeSeller from './pages/BecomeSeller';

// Seller pages
import SellerDashboard from './pages/seller/Dashboard';
import SellerProducts from './pages/seller/Products';
import SellerProductForm from './pages/seller/ProductForm';
import SellerOrders from './pages/seller/Orders';

// Admin pages
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import ProductForm from './pages/admin/ProductForm';
import AdminOrders from './pages/admin/Orders';

/**
 * App Component — Route Configuration
 * ─────────────────────────────────────────────────────────
 * Routes are organized into four tiers:
 *
 * 1. PUBLIC — No authentication required
 *    /, /products/:id, /cart, /login, /register, /shop/:sellerId
 *
 * 2. PROTECTED — Requires login (wrapped in <ProtectedRoute>)
 *    /checkout, /orders, /orders/:id, /profile, /become-seller
 *
 * 3. SELLER — Requires login + seller role (wrapped in <SellerRoute>)
 *    /seller/dashboard, /seller/products, /seller/orders
 *
 * 4. ADMIN — Requires login + admin role (wrapped in <AdminRoute>)
 *    /admin/dashboard, /admin/products, /admin/orders
 */
const App = () => {
  return (
    <div className="app-wrapper">
      <Navbar />

      <main className="pb-4">
        <Routes>
          {/* ─── Public Routes ──────────────────────── */}
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/shop/:sellerId" element={<Shop />} />

          {/* ─── Protected Routes (auth required) ───── */}
          <Route path="/checkout" element={
            <ProtectedRoute><Checkout /></ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute><OrderHistory /></ProtectedRoute>
          } />
          <Route path="/orders/:id" element={
            <ProtectedRoute><OrderDetails /></ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />
          <Route path="/become-seller" element={
            <ProtectedRoute><BecomeSeller /></ProtectedRoute>
          } />

          {/* ─── Seller Routes (seller role required) ─── */}
          <Route path="/seller/dashboard" element={
            <SellerRoute><SellerDashboard /></SellerRoute>
          } />
          <Route path="/seller/products" element={
            <SellerRoute><SellerProducts /></SellerRoute>
          } />
          <Route path="/seller/products/new" element={
            <SellerRoute><SellerProductForm /></SellerRoute>
          } />
          <Route path="/seller/products/:id/edit" element={
            <SellerRoute><SellerProductForm /></SellerRoute>
          } />
          <Route path="/seller/orders" element={
            <SellerRoute><SellerOrders /></SellerRoute>
          } />

          {/* ─── Admin Routes (admin role required) ─── */}
          <Route path="/admin/dashboard" element={
            <AdminRoute><Dashboard /></AdminRoute>
          } />
          <Route path="/admin/products" element={
            <AdminRoute><AdminProducts /></AdminRoute>
          } />
          <Route path="/admin/products/new" element={
            <AdminRoute><ProductForm /></AdminRoute>
          } />
          <Route path="/admin/products/:id/edit" element={
            <AdminRoute><ProductForm /></AdminRoute>
          } />
          <Route path="/admin/orders" element={
            <AdminRoute><AdminOrders /></AdminRoute>
          } />

          {/* ─── 404 Fallback ───────────────────────── */}
          <Route path="*" element={
            <div className="container mt-5 text-center">
              <h1 className="display-1 text-muted">404</h1>
              <p className="lead">Page not found</p>
            </div>
          } />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-dark text-white text-center py-3 mt-auto">
        <div className="container">
          <small>&copy; {new Date().getFullYear()} ShopHub. Built for learning full-stack development.</small>
        </div>
      </footer>
    </div>
  );
};

export default App;
