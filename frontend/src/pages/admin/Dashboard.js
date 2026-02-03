import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import productService from '../../services/productService';
import userService from '../../services/userService';
import Loading from '../../components/Loading';

/**
 * Admin Dashboard
 * ─────────────────────────────────────────────────────────
 * Shows key metrics: total orders, revenue, products, users.
 * Also displays recent orders.
 */
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [productCount, setProductCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsData, productsData, usersData, ordersData] = await Promise.all([
          orderService.getStats(),
          productService.getProducts({ limit: 1 }),
          userService.getAllUsers(),
          orderService.getAllOrders({ limit: 5 }),
        ]);

        setStats(statsData.data);
        setProductCount(productsData.pagination.total);
        setUserCount(usersData.total);
        setRecentOrders(ordersData.data);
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
      title: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: 'bi-receipt',
      color: '#007bff',
    },
    {
      title: 'Products',
      value: productCount,
      icon: 'bi-box-seam',
      color: '#6f42c1',
    },
    {
      title: 'Users',
      value: userCount,
      icon: 'bi-people',
      color: '#fd7e14',
    },
  ];

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-speedometer2 me-2"></i>Admin Dashboard
      </h2>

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

      {/* Order Status Breakdown */}
      {stats?.statusCounts && (
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5>Order Status Breakdown</h5>
            <div className="d-flex gap-3 flex-wrap mt-3">
              {Object.entries(stats.statusCounts).map(([status, count]) => (
                <div key={status} className="text-center">
                  <div className="fs-4 fw-bold">{count}</div>
                  <div className="small text-muted">{status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Links */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <Link to="/admin/products" className="card shadow-sm text-decoration-none">
            <div className="card-body d-flex align-items-center gap-3">
              <i className="bi bi-box-seam fs-3 text-primary"></i>
              <div>
                <h6 className="mb-0">Manage Products</h6>
                <small className="text-muted">Add, edit, or remove products</small>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6">
          <Link to="/admin/orders" className="card shadow-sm text-decoration-none">
            <div className="card-body d-flex align-items-center gap-3">
              <i className="bi bi-receipt fs-3 text-primary"></i>
              <div>
                <h6 className="mb-0">Manage Orders</h6>
                <small className="text-muted">Update order statuses</small>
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
            <Link to="/admin/orders" className="btn btn-sm btn-outline-primary">
              View All
            </Link>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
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
                    <td>${order.totalPrice.toFixed(2)}</td>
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
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
