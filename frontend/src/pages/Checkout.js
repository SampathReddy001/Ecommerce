import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import orderService from '../services/orderService';
import Message from '../components/Message';

/**
 * Checkout Page
 * ─────────────────────────────────────────────────────────
 * Collects shipping info, shows order summary, and handles
 * dummy payment (no real gateway).
 *
 * FLOW:
 * 1. User fills in shipping address
 * 2. Reviews order summary
 * 3. Clicks "Place Order" → creates order in backend
 * 4. Clicks "Pay Now" → marks order as paid (dummy)
 * 5. Shows success message → redirects to order details
 */
const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
  });
  const [step, setStep] = useState('shipping'); // shipping → review → paying → success
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const shippingCost = cartTotal > 100 ? 0 : 10;
  const tax = parseFloat((cartTotal * 0.08).toFixed(2));
  const total = parseFloat((cartTotal + shippingCost + tax).toFixed(2));

  const handleShippingChange = (e) => {
    setShipping({ ...shipping, [e.target.name]: e.target.value });
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setStep('review');
  };

  const handlePlaceOrder = async () => {
    setError('');
    setLoading(true);

    try {
      const orderData = {
        orderItems: cartItems.map((item) => ({
          product: item.product,
          quantity: item.quantity,
        })),
        shippingAddress: shipping,
      };

      const response = await orderService.createOrder(orderData);
      setOrderId(response.data._id);
      setStep('paying');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handleDummyPayment = async () => {
    setLoading(true);
    setError('');

    try {
      // Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await orderService.payOrder(orderId);

      clearCart();
      setStep('success');
    } catch (err) {
      setError('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Redirect if cart is empty and we're not in success state
  if (cartItems.length === 0 && step !== 'success') {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-bag-check me-2"></i>Checkout
      </h2>

      {/* Progress Steps */}
      <div className="d-flex justify-content-center mb-4">
        {['Shipping', 'Review', 'Payment'].map((label, idx) => {
          const stepMap = ['shipping', 'review', 'paying'];
          const currentIdx = stepMap.indexOf(step === 'success' ? 'paying' : step);
          return (
            <div key={label} className="d-flex align-items-center">
              <div
                className={`rounded-circle d-flex align-items-center justify-content-center ${
                  idx <= currentIdx ? 'bg-primary text-white' : 'bg-light text-muted'
                }`}
                style={{ width: 36, height: 36 }}
              >
                {idx + 1}
              </div>
              <span className={`ms-2 me-4 ${idx <= currentIdx ? 'fw-bold' : 'text-muted'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {error && <Message variant="danger">{error}</Message>}

      <div className="row g-4">
        <div className="col-lg-8">
          {/* Step 1: Shipping Form */}
          {step === 'shipping' && (
            <div className="card shadow-sm">
              <div className="card-body">
                <h5>Shipping Address</h5>
                <hr />
                <form onSubmit={handleShippingSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text" name="fullName" className="form-control"
                      value={shipping.fullName} onChange={handleShippingChange} required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Address</label>
                    <input
                      type="text" name="address" className="form-control"
                      value={shipping.address} onChange={handleShippingChange} required
                    />
                  </div>
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label">City</label>
                      <input
                        type="text" name="city" className="form-control"
                        value={shipping.city} onChange={handleShippingChange} required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">State</label>
                      <input
                        type="text" name="state" className="form-control"
                        value={shipping.state} onChange={handleShippingChange} required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">ZIP Code</label>
                      <input
                        type="text" name="zipCode" className="form-control"
                        value={shipping.zipCode} onChange={handleShippingChange} required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary mt-3">
                    Continue to Review
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Step 2: Review Order */}
          {step === 'review' && (
            <div className="card shadow-sm">
              <div className="card-body">
                <h5>Review Your Order</h5>
                <hr />
                <div className="mb-3">
                  <strong>Ship to:</strong>
                  <p className="mb-0 text-muted">
                    {shipping.fullName}, {shipping.address}, {shipping.city},{' '}
                    {shipping.state} {shipping.zipCode}
                  </p>
                </div>
                <hr />
                {cartItems.map((item) => (
                  <div key={item.product} className="d-flex justify-content-between align-items-center mb-2">
                    <div>
                      {item.name} × {item.quantity}
                    </div>
                    <div>${(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                ))}
                <hr />
                <div className="d-flex gap-2">
                  <button className="btn btn-outline-secondary" onClick={() => setStep('shipping')}>
                    Back
                  </button>
                  <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={loading}>
                    {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
                    Place Order
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 'paying' && (
            <div className="card shadow-sm">
              <div className="card-body text-center py-5">
                <i className="bi bi-credit-card fs-1 text-primary mb-3 d-block"></i>
                <h5>Complete Your Payment</h5>
                <p className="text-muted">
                  This is a demo payment. Click the button below to simulate a successful payment.
                </p>
                <button
                  className="btn btn-success btn-lg"
                  onClick={handleDummyPayment}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-lock me-2"></i>
                      Pay ${total.toFixed(2)}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <div className="card shadow-sm">
              <div className="card-body text-center py-5">
                <i className="bi bi-check-circle text-success" style={{ fontSize: '4rem' }}></i>
                <h3 className="mt-3 text-success">Payment Successful!</h3>
                <p className="text-muted">Your order has been placed and paid for.</p>
                <p>Order ID: <strong>{orderId}</strong></p>
                <div className="d-flex gap-2 justify-content-center">
                  <button
                    className="btn btn-primary"
                    onClick={() => navigate(`/orders/${orderId}`)}
                  >
                    View Order
                  </button>
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => navigate('/')}
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        {step !== 'success' && (
          <div className="col-lg-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h5>Order Summary</h5>
                <hr />
                <div className="d-flex justify-content-between mb-2">
                  <span>Items:</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping:</span>
                  <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span>Tax:</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between">
                  <strong>Total:</strong>
                  <strong className="text-primary fs-5">${total.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
