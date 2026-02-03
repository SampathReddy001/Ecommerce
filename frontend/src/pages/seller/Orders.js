import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../../services/orderService';
import Loading from '../../components/Loading';
import Message from '../../components/Message';

/**
 * Seller Orders Page
 * ─────────────────────────────────────────────────────────
 * Shows orders that contain at least one of the seller's products.
 * Displays only the seller's items within each order.
 */
const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await orderService.getSellerOrders();
        setOrders(data.data);
      } catch {
        setError('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <Loading />;

  // Calculate totals
  const totalRevenue = orders
    .filter((o) => o.isPaid)
    .reduce((sum, o) => sum + o.sellerTotal, 0);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-bag-check me-2"></i>My Orders
        </h2>
        <div className="text-end">
          <div className="text-muted small">Total Revenue (Paid)</div>
          <div className="fs-4 text-success fw-bold">${totalRevenue.toFixed(2)}</div>
        </div>
      </div>

      {error && <Message variant="danger">{error}</Message>}

      {orders.length === 0 ? (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <i className="bi bi-bag-x fs-1 text-muted"></i>
            <h5 className="mt-3">No orders yet</h5>
            <p className="text-muted">
              When customers buy your products, their orders will appear here.
            </p>
            <Link to="/seller/products" className="btn btn-primary">
              <i className="bi bi-box-seam me-1"></i>Manage Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Your Items</th>
                  <th>Your Earnings</th>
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
                      <Link to={`/orders/${order._id}`}>
                        #{order._id.slice(-8)}
                      </Link>
                    </td>
                    <td>{order.user?.name || 'N/A'}</td>
                    <td>
                      <div style={{ maxWidth: 200 }}>
                        {order.orderItems.map((item, idx) => (
                          <div key={idx} className="small text-truncate">
                            {item.quantity}x {item.name}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <strong className="text-success">
                        ${order.sellerTotal.toFixed(2)}
                      </strong>
                    </td>
                    <td>
                      {order.isPaid ? (
                        <i className="bi bi-check-circle text-success" title="Paid"></i>
                      ) : (
                        <i className="bi bi-x-circle text-danger" title="Not paid"></i>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${
                        order.status === 'Delivered' ? 'bg-success' :
                        order.status === 'Cancelled' ? 'bg-danger' :
                        order.status === 'Shipped' ? 'bg-info' : 'bg-primary'
                      }`}>
                        {order.status}
                      </span>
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
      )}

      <p className="text-muted small mt-3">
        {orders.length} orders containing your products
      </p>
    </div>
  );
};

export default SellerOrders;
