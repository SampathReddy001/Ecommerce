import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import orderService from '../services/orderService';
import Loading from '../components/Loading';
import Message from '../components/Message';

/**
 * Order Details Page
 * ─────────────────────────────────────────────────────────
 * Shows full details of a single order including items,
 * shipping address, payment status, and order status.
 */
const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await orderService.getOrder(id);
        setOrder(data.data);
      } catch {
        setError('Order not found');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) return <Loading />;
  if (error) return <div className="container mt-4"><Message variant="danger">{error}</Message></div>;
  if (!order) return null;

  return (
    <div className="container mt-4">
      <button className="btn btn-outline-secondary mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-1"></i>Back
      </button>

      <h2 className="mb-4">Order #{order._id.slice(-8)}</h2>

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Shipping Info */}
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h5>Shipping</h5>
              <p className="mb-1">
                <strong>{order.shippingAddress.fullName}</strong>
              </p>
              <p className="text-muted mb-0">
                {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
                {order.shippingAddress.state} {order.shippingAddress.zipCode}
              </p>
            </div>
          </div>

          {/* Payment Info */}
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              <h5>Payment</h5>
              {order.isPaid ? (
                <Message variant="success">
                  Paid on {new Date(order.paidAt).toLocaleString()}
                </Message>
              ) : (
                <Message variant="warning">Not paid</Message>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Items</h5>
              <hr />
              {order.orderItems.map((item, idx) => (
                <div key={idx} className="d-flex justify-content-between align-items-center mb-2">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 4 }}
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/50x50?text=N/A';
                      }}
                    />
                    <span>{item.name}</span>
                  </div>
                  <span>
                    {item.quantity} × ${item.price.toFixed(2)} ={' '}
                    <strong>${(item.quantity * item.price).toFixed(2)}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Order Summary</h5>
              <hr />
              <div className="d-flex justify-content-between mb-2">
                <span>Items:</span>
                <span>${order.itemsTotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span>${order.shippingCost.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Tax:</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between mb-3">
                <strong>Total:</strong>
                <strong className="text-primary fs-5">${order.totalPrice.toFixed(2)}</strong>
              </div>

              <div className="d-flex justify-content-between align-items-center">
                <span>Status:</span>
                <span className={`badge ${
                  order.status === 'Delivered' ? 'bg-success' :
                  order.status === 'Cancelled' ? 'bg-danger' : 'bg-primary'
                }`}>
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <p className="text-muted small mt-3">
            Order placed: {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
