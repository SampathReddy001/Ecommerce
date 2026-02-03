import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import Message from '../components/Message';

/**
 * Become a Seller Page
 * ─────────────────────────────────────────────────────────
 * Allows regular users to register as sellers by providing
 * their shop name and description.
 */
const BecomeSeller = () => {
  const { user, isSeller, updateUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    shopName: '',
    shopDescription: '',
    shopLogo: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If already a seller, redirect to seller dashboard
  if (isSeller) {
    navigate('/seller/dashboard');
    return null;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await userService.becomeSeller(formData);
      
      // Update auth context with new user data and token
      updateUser(response.data, response.token);
      
      navigate('/seller/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register as seller');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <i className="bi bi-shop fs-1 text-primary"></i>
                <h3 className="mt-2">Become a Seller</h3>
                <p className="text-muted">
                  Start selling your products on ShopHub and reach thousands of customers!
                </p>
              </div>

              {error && <Message variant="danger">{error}</Message>}

              <div className="alert alert-info">
                <i className="bi bi-info-circle me-2"></i>
                <strong>Benefits of selling on ShopHub:</strong>
                <ul className="mb-0 mt-2">
                  <li>Reach thousands of customers</li>
                  <li>Easy product management</li>
                  <li>Track your orders and sales</li>
                  <li>No monthly fees — only pay when you sell</li>
                </ul>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Shop Name *</label>
                  <input
                    type="text"
                    name="shopName"
                    className="form-control"
                    value={formData.shopName}
                    onChange={handleChange}
                    placeholder="e.g., John's Electronics Store"
                    required
                    maxLength={100}
                  />
                  <div className="form-text">
                    This is how customers will see your store.
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Shop Description</label>
                  <textarea
                    name="shopDescription"
                    className="form-control"
                    rows="3"
                    value={formData.shopDescription}
                    onChange={handleChange}
                    placeholder="Tell customers what you sell and what makes your shop special..."
                    maxLength={500}
                  />
                  <div className="form-text">
                    {formData.shopDescription.length}/500 characters
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label">Shop Logo URL (optional)</label>
                  <input
                    type="url"
                    name="shopLogo"
                    className="form-control"
                    value={formData.shopLogo}
                    onChange={handleChange}
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 btn-lg"
                  disabled={loading || !formData.shopName.trim()}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-shop me-2"></i>
                      Start Selling
                    </>
                  )}
                </button>
              </form>

              <p className="text-muted small text-center mt-3 mb-0">
                By becoming a seller, you agree to our seller terms and conditions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BecomeSeller;
