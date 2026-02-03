import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import productService from '../../services/productService';
import Loading from '../../components/Loading';
import Message from '../../components/Message';

/**
 * Admin Product Form
 * ─────────────────────────────────────────────────────────
 * Shared form for creating AND editing products.
 * If URL has an :id param, it's edit mode; otherwise, create mode.
 */
const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Other'];

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: 'Electronics',
    stock: '',
    featured: false,
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // If editing, fetch existing product data
  useEffect(() => {
    if (isEdit) {
      const fetchProduct = async () => {
        try {
          const data = await productService.getProduct(id);
          const p = data.data;
          setFormData({
            name: p.name,
            description: p.description,
            price: p.price,
            image: p.image,
            category: p.category,
            stock: p.stock,
            featured: p.featured || false,
          });
        } catch {
          setError('Product not found');
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
      };

      if (isEdit) {
        await productService.updateProduct(id, payload);
      } else {
        await productService.createProduct(payload);
      }

      navigate('/admin/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h3 className="mb-4">
                <i className={`bi ${isEdit ? 'bi-pencil' : 'bi-plus-lg'} me-2`}></i>
                {isEdit ? 'Edit Product' : 'Add New Product'}
              </h3>

              {error && <Message variant="danger">{error}</Message>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text" name="name" className="form-control"
                    value={formData.name} onChange={handleChange} required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Description *</label>
                  <textarea
                    name="description" className="form-control" rows="4"
                    value={formData.description} onChange={handleChange} required
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Price ($) *</label>
                    <input
                      type="number" name="price" className="form-control"
                      value={formData.price} onChange={handleChange}
                      min="0" step="0.01" required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Stock *</label>
                    <input
                      type="number" name="stock" className="form-control"
                      value={formData.stock} onChange={handleChange}
                      min="0" required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Category *</label>
                  <select
                    name="category" className="form-select"
                    value={formData.category} onChange={handleChange}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Image URL</label>
                  <input
                    type="url" name="image" className="form-control"
                    value={formData.image} onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                  />
                  {formData.image && (
                    <img
                      src={formData.image}
                      alt="Preview"
                      className="mt-2 rounded"
                      style={{ maxHeight: 150, objectFit: 'cover' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                </div>

                <div className="form-check mb-4">
                  <input
                    type="checkbox" name="featured" className="form-check-input"
                    checked={formData.featured} onChange={handleChange}
                    id="featured"
                  />
                  <label className="form-check-label" htmlFor="featured">
                    Featured Product
                  </label>
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving && <span className="spinner-border spinner-border-sm me-2"></span>}
                    {isEdit ? 'Update Product' : 'Create Product'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate('/admin/products')}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductForm;
