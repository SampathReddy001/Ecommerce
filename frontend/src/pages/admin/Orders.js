import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import Loading from '../../components/Loading';
import Message from '../../components/Message';

/**
 * Admin Orders Page
 * ─────────────────────────────────────────────────────────
 * Lists all orders with inline status update dropdown.
 */
const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const fetchOrders = async () => {
    try {
      const params = { limit: 50 };
      if (filterStatus) params.status = filterStatus;
      const data = await orderService.getAllOrders(params);
      setOrders(data.data);
    } catch {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filterStatus]); // eslint-disable-line

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const data = await orderService.updateOrderStatus(orderId, newStatus);
      setOrders(orders.map((o) => (o._id === orderId ? data.data : o)));
      setSuccess(`Order status updated to "${newStatus}"`);
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to update status');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-receipt me-2"></i>Manage Orders
        </h2>
        <select
          className="form-select w-auto"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <Message variant="danger" onClose={() => setError('')}>{error}</Message>}
      {success && <Message variant="success">{success}</Message>}

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="small">
                    <Link to={`/orders/${order._id}`}>#{order._id.slice(-8)}</Link>
                  </td>
                  <td>{order.user?.name || 'N/A'}</td>
                  <td>{order.orderItems.length}</td>
                  <td><strong>${order.totalPrice.toFixed(2)}</strong></td>
                  <td>
                    {order.isPaid ? (
                      <i className="bi bi-check-circle text-success"></i>
                    ) : (
                      <i className="bi bi-x-circle text-danger"></i>
                    )}
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      style={{ width: 130 }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="small text-muted">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <Link
                      to={`/orders/${order._id}`}
                      className="btn btn-sm btn-outline-primary"
                    >
                      <i className="bi bi-eye"></i>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted small mt-3">{orders.length} orders</p>
    </div>
  );
};

export default Orders;
