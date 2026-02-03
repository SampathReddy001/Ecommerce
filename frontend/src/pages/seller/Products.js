import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import productService from '../../services/productService';
import Loading from '../../components/Loading';
import Message from '../../components/Message';

/**
 * Seller Products Page
 * ─────────────────────────────────────────────────────────
 * Displays all products owned by the current seller.
 * Allows editing and deleting products.
 */
const SellerProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchProducts = async () => {
    try {
      const data = await productService.getMyProducts();
      setProducts(data.data);
    } catch {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;

    try {
      await productService.deleteProduct(id);
      setProducts(products.filter((p) => p._id !== id));
      setSuccess(`"${name}" deleted successfully`);
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to delete product');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-box-seam me-2"></i>My Products
        </h2>
        <Link to="/seller/products/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i>Add Product
        </Link>
      </div>

      {error && <Message variant="danger" onClose={() => setError('')}>{error}</Message>}
      {success && <Message variant="success" onClose={() => setSuccess('')}>{success}</Message>}

      {products.length === 0 ? (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <i className="bi bi-box-seam fs-1 text-muted"></i>
            <h5 className="mt-3">No products yet</h5>
            <p className="text-muted">Start adding products to your shop!</p>
            <Link to="/seller/products/new" className="btn btn-primary">
              <i className="bi bi-plus-lg me-1"></i>Add Your First Product
            </Link>
          </div>
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 60 }}></th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th style={{ width: 120 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <img
                        src={product.image}
                        alt=""
                        style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
                        onError={(e) => {
                          e.target.src = 'https://placehold.co/40x40?text=N/A';
                        }}
                      />
                    </td>
                    <td>
                      <Link to={`/products/${product._id}`} className="text-decoration-none">
                        <strong>{product.name}</strong>
                      </Link>
                    </td>
                    <td>
                      <span className="badge bg-secondary">{product.category}</span>
                    </td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>
                      <span className={product.stock > 0 ? 'text-success' : 'text-danger'}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <i className="bi bi-star-fill star-filled me-1"></i>
                      {product.rating.toFixed(1)}
                    </td>
                    <td>
                      <Link
                        to={`/seller/products/${product._id}/edit`}
                        className="btn btn-sm btn-outline-primary me-1"
                      >
                        <i className="bi bi-pencil"></i>
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(product._id, product.name)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-muted small mt-3">{products.length} products total</p>
    </div>
  );
};

export default SellerProducts;
