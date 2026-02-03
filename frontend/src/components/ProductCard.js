import { Link } from 'react-router-dom';
import Rating from './Rating';
import { useCart } from '../context/CartContext';

/**
 * ProductCard Component
 * ─────────────────────────────────────────────────────────
 * Displays a product in the grid. Includes:
 * - Product image, name, price, rating
 * - Seller/shop name with link
 * - "Add to Cart" button
 * - Links to product detail page
 */
const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  return (
    <div className="card product-card shadow-sm">
      <Link to={`/products/${product._id}`}>
        <img
          src={product.image}
          className="card-img-top"
          alt={product.name}
          onError={(e) => {
            e.target.src = 'https://placehold.co/400x400?text=No+Image';
          }}
        />
      </Link>
      <div className="card-body d-flex flex-column">
        <Link
          to={`/products/${product._id}`}
          className="text-decoration-none text-dark"
        >
          <h6 className="card-title mb-1" style={{ minHeight: '2.8em' }}>
            {product.name}
          </h6>
        </Link>

        {/* Seller info */}
        {product.seller && (
          <Link
            to={`/shop/${product.seller._id || product.seller}`}
            className="text-decoration-none small text-muted mb-1"
          >
            <i className="bi bi-shop me-1"></i>
            {product.seller.shopName || product.seller.name || 'Shop'}
          </Link>
        )}

        <Rating value={product.rating} count={product.numReviews} />

        <div className="mt-auto pt-2 d-flex justify-content-between align-items-center">
          <span className="h5 mb-0 text-primary">${product.price.toFixed(2)}</span>
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Out of Stock' : (
              <><i className="bi bi-cart-plus me-1"></i>Add</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
