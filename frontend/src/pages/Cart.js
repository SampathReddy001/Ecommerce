import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

/**
 * Cart Page
 * ─────────────────────────────────────────────────────────
 * Displays cart items with quantity controls, removal, and
 * a summary with subtotal. "Proceed to Checkout" requires login.
 */
const Cart = () => {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
    } else {
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mt-5 text-center">
        <i className="bi bi-cart-x fs-1 text-muted"></i>
        <h4 className="mt-3">Your cart is empty</h4>
        <p className="text-muted">Looks like you haven't added anything yet.</p>
        <Link to="/" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-cart3 me-2"></i>Shopping Cart
      </h2>

      <div className="row g-4">
        {/* Cart Items */}
        <div className="col-lg-8">
          {cartItems.map((item) => (
            <div key={item.product} className="card mb-3 shadow-sm">
              <div className="card-body">
                <div className="row align-items-center">
                  {/* Image */}
                  <div className="col-3 col-md-2">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="img-fluid rounded"
                      onError={(e) => {
                        e.target.src = 'https://placehold.co/100x100?text=N/A';
                      }}
                    />
                  </div>

                  {/* Name */}
                  <div className="col-9 col-md-3">
                    <Link
                      to={`/products/${item.product}`}
                      className="text-decoration-none"
                    >
                      <strong>{item.name}</strong>
                    </Link>
                  </div>

                  {/* Price */}
                  <div className="col-4 col-md-2 mt-2 mt-md-0">
                    ${item.price.toFixed(2)}
                  </div>

                  {/* Quantity */}
                  <div className="col-4 col-md-3 mt-2 mt-md-0">
                    <div className="input-group input-group-sm" style={{ maxWidth: '130px' }}>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.product, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="input-group-text bg-white px-3">
                        {item.quantity}
                      </span>
                      <button
                        className="btn btn-outline-secondary"
                        onClick={() => updateQuantity(item.product, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Subtotal + Remove */}
                  <div className="col-4 col-md-2 mt-2 mt-md-0 text-end">
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                    <button
                      className="btn btn-sm text-danger d-block ms-auto mt-1"
                      onClick={() => removeFromCart(item.product)}
                    >
                      <i className="bi bi-trash"></i> Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button className="btn btn-outline-danger btn-sm" onClick={clearCart}>
            <i className="bi bi-trash me-1"></i>Clear Cart
          </button>
        </div>

        {/* Order Summary */}
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Order Summary</h5>
              <hr />
              <div className="d-flex justify-content-between mb-2">
                <span>Items ({cartItems.reduce((s, i) => s + i.quantity, 0)}):</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span>{cartTotal > 100 ? 'Free' : '$10.00'}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Tax (8%):</span>
                <span>${(cartTotal * 0.08).toFixed(2)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between mb-3">
                <strong>Total:</strong>
                <strong className="text-primary fs-5">
                  ${(cartTotal + (cartTotal > 100 ? 0 : 10) + cartTotal * 0.08).toFixed(2)}
                </strong>
              </div>
              <button
                className="btn btn-primary w-100"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
