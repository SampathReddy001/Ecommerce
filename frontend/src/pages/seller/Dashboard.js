import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import orderService from '../../services/orderService';
import productService from '../../services/productService';
import Loading from '../../components/Loading';

/**
 * Seller Dashboard
 * ─────────────────────────────────────────────────────────
 * Shows seller-specific stats: revenue, orders, products sold.
 * Also displays recent orders for the seller's products.
 */
const SellerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsData, ordersData] = await Promise.all([
          orderService.getSellerStats(),
          orderService.getSellerOrders(),
        ]);

        setStats(statsData.data);
        setRecentOrders(ordersData.data.slice(0, 5)); // Last 5 orders
      } catch (err) {
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <Loading />;

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${(stats?.totalRevenue || 0).toFixed(2)}`,
      icon: 'bi-currency-dollar',
      color: '#28a745',
    },
    {
      title: 'Orders Received',
      value: stats?.totalOrders || 0,
      icon: 'bi-bag-check',
      color: '#007bff',
    },
    {
      title: 'Items Sold',
      value: stats?.totalItemsSold || 0,
      icon: 'bi-box-seam',
      color: '#6f42c1',
    },
    {
      title: 'My Products',
      value: stats?.totalProducts || 0,
      icon: 'bi-grid',
      color: '#fd7e14',
    },
  ];

  return (
    <div className="container mt-4">
      {/* Seller Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">
            <i className="bi bi-shop me-2"></i>Seller Dashboard
          </h2>
          <p className="text-muted mb-0">
            Welcome back, <strong>{user?.shopName || user?.name}</strong>!
          </p>
        </div>
        <Link to="/seller/products/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i>Add Product
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="row g-3 mb-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="col-6 col-lg-3">
            <div className="card stat-card shadow-sm" style={{ borderLeftColor: stat.color }}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">{stat.title}</div>
                    <div className="fs-4 fw-bold">{stat.value}</div>
                  </div>
                  <i className={`bi ${stat.icon} fs-2`} style={{ color: stat.color }}></i>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <Link to="/seller/products" className="card shadow-sm text-decoration-none">
            <div className="card-body d-flex align-items-center gap-3">
              <i className="bi bi-box-seam fs-3 text-primary"></i>
              <div>
                <h6 className="mb-0">Manage Products</h6>
                <small className="text-muted">Add, edit, or remove your products</small>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6">
          <Link to="/seller/orders" className="card shadow-sm text-decoration-none">
            <div className="card-body d-flex align-items-center gap-3">
              <i className="bi bi-bag-check fs-3 text-primary"></i>
              <div>
                <h6 className="mb-0">View Orders</h6>
                <small className="text-muted">See orders for your products</small>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Recent Orders</h5>
            <Link to="/seller/orders" className="btn btn-sm btn-outline-primary">
              View All
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <i className="bi bi-bag-x fs-1"></i>
              <p className="mt-2">No orders yet. Share your products to get started!</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Your Earnings</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <Link to={`/orders/${order._id}`}>
                          #{order._id.slice(-8)}
                        </Link>
                      </td>
                      <td>{order.user?.name || 'N/A'}</td>
                      <td>{order.orderItems.length}</td>
                      <td className="text-success fw-bold">
                        ${order.sellerTotal.toFixed(2)}
                      </td>
                      <td>
                        <span className={`badge ${
                          order.status === 'Delivered' ? 'bg-success' :
                          order.status === 'Cancelled' ? 'bg-danger' : 'bg-primary'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
