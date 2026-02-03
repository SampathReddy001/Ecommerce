import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import productService from '../services/productService';
import { useCart } from '../context/CartContext';
import Rating from '../components/Rating';
import Loading from '../components/Loading';
import Message from '../components/Message';

/**
 * Product Details Page
 * ─────────────────────────────────────────────────────────
 * Shows full product info with quantity selector and add-to-cart.
 * Also displays seller information with link to their shop.
 * Uses useParams() to get the product ID from the URL.
 */
const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await productService.getProduct(id);
        setProduct(data.data);
      } catch {
        setError('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <Loading />;
  if (error) return <div className="container mt-4"><Message variant="danger">{error}</Message></div>;
  if (!product) return null;

  return (
    <div className="container mt-4">
      <button className="btn btn-outline-secondary mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-1"></i>Back
      </button>

      {added && <Message variant="success">Added to cart!</Message>}

      <div className="row g-4">
        {/* Product Image */}
        <div className="col-md-5">
          <img
            src={product.image}
            alt={product.name}
            className="img-fluid rounded shadow-sm"
            style={{ width: '100%', maxHeight: '450px', objectFit: 'cover' }}
            onError={(e) => {
              e.target.src = 'https://placehold.co/400x400?text=No+Image';
            }}
          />
        </div>

        {/* Product Info */}
        <div className="col-md-4">
          <h2>{product.name}</h2>
          <Rating value={product.rating} count={product.numReviews} />
          <hr />
          <h3 className="text-primary">${product.price.toFixed(2)}</h3>
          <p className="mt-3">{product.description}</p>
          <p>
            <strong>Category:</strong>{' '}
            <span className="badge bg-secondary">{product.category}</span>
          </p>

          {/* Seller Info */}
          {product.seller && (
            <div className="card bg-light mt-3">
              <div className="card-body py-2">
                <div className="d-flex align-items-center">
                  <i className="bi bi-shop fs-4 text-primary me-2"></i>
                  <div>
                    <small className="text-muted d-block">Sold by</small>
                    <Link 
                      to={`/shop/${product.seller._id}`}
                      className="fw-bold text-decoration-none"
                    >
                      {product.seller.shopName || product.seller.name}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Add to Cart Card */}
        <div className="col-md-3">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between mb-3">
                <span>Price:</span>
                <strong>${product.price.toFixed(2)}</strong>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span>Status:</span>
                <span className={product.stock > 0 ? 'text-success' : 'text-danger'}>
                  {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                </span>
              </div>

              {product.stock > 0 && (
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span>Qty:</span>
                  <select
                    className="form-select form-select-sm w-auto"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  >
                    {[...Array(Math.min(product.stock, 10)).keys()].map((i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                className="btn btn-primary w-100"
                disabled={product.stock === 0}
                onClick={handleAddToCart}
              >
                <i className="bi bi-cart-plus me-2"></i>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
