import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../services/orderService';
import Loading from '../components/Loading';
import Message from '../components/Message';

/**
 * Order History Page
 * ─────────────────────────────────────────────────────────
 * Shows a list of the current user's past orders.
 */
const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await orderService.getMyOrders();
        setOrders(data.data);
      } catch {
        setError('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const statusBadge = (status) => {
    const classes = {
      Pending: 'badge-pending',
      Processing: 'badge-processing',
      Shipped: 'badge-shipped',
      Delivered: 'badge-delivered',
      Cancelled: 'badge-cancelled',
    };
    return `badge ${classes[status] || 'bg-secondary'}`;
  };

  if (loading) return <Loading />;

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-bag me-2"></i>My Orders
      </h2>

      {error && <Message variant="danger">{error}</Message>}

      {orders.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-bag-x fs-1 text-muted"></i>
          <p className="mt-3 text-muted">You haven't placed any orders yet.</p>
          <Link to="/" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="text-muted small">{order._id.slice(-8)}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>{order.orderItems.length} item(s)</td>
                  <td><strong>${order.totalPrice.toFixed(2)}</strong></td>
                  <td>
                    {order.isPaid ? (
                      <i className="bi bi-check-circle text-success"></i>
                    ) : (
                      <i className="bi bi-x-circle text-danger"></i>
                    )}
                  </td>
                  <td>
                    <span className={statusBadge(order.status)}>{order.status}</span>
                  </td>
                  <td>
                    <Link to={`/orders/${order._id}`} className="btn btn-sm btn-outline-primary">
                      Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
