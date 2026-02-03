import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import productService from '../services/productService';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';
import Message from '../components/Message';

/**
 * Home Page
 * ─────────────────────────────────────────────────────────
 * Main product listing page with:
 * - Keyword search
 * - Category filter
 * - Price range filter
 * - Sort options
 * - Pagination
 *
 * Uses URL search params so filters are shareable/bookmarkable.
 */
const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Read filters from URL params
  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page')) || 1;

  // Fetch products whenever filters change
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 12, sort };
      if (keyword) params.keyword = keyword;
      if (category) params.category = category;

      const data = await productService.getProducts(params);
      setProducts(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [keyword, category, sort, page]);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await productService.getCategories();
        setCategories(data.data);
      } catch {
        // Categories are non-critical
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ─── Filter Handlers ─────────────────────────────────
  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Reset to page 1 when filters change
    if (key !== 'page') params.set('page', '1');
    setSearchParams(params);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    updateFilter('keyword', formData.get('keyword'));
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  return (
    <>
      {/* Hero Section */}
      <div className="hero-section">
        <div className="container text-center">
          <h1 className="display-5 fw-bold mb-3">Welcome to ShopHub</h1>
          <p className="lead mb-4">Discover amazing products at great prices</p>
          <form onSubmit={handleSearch} className="row g-2 justify-content-center">
            <div className="col-12 col-md-6 col-lg-4">
              <div className="input-group">
                <input
                  type="text"
                  name="keyword"
                  className="form-control form-control-lg"
                  placeholder="Search products..."
                  defaultValue={keyword}
                />
                <button className="btn btn-light" type="submit">
                  <i className="bi bi-search"></i>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="container">
        {/* Filters Bar */}
        <div className="row mb-4 g-2 align-items-center">
          <div className="col-auto">
            <select
              className="form-select"
              value={category}
              onChange={(e) => updateFilter('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="col-auto">
            <select
              className="form-select"
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
          {(keyword || category) && (
            <div className="col-auto">
              <button className="btn btn-outline-secondary btn-sm" onClick={clearFilters}>
                <i className="bi bi-x-lg me-1"></i>Clear Filters
              </button>
            </div>
          )}
          <div className="col-auto ms-auto text-muted small">
            {pagination.total || 0} product{pagination.total !== 1 ? 's' : ''} found
          </div>
        </div>

        {/* Content */}
        {error && <Message variant="danger">{error}</Message>}

        {loading ? (
          <Loading />
        ) : products.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-search fs-1 text-muted"></i>
            <p className="mt-3 text-muted">No products found. Try different filters.</p>
          </div>
        ) : (
          <>
            {/* Product Grid */}
            <div className="row g-4">
              {products.map((product) => (
                <div key={product._id} className="col-6 col-md-4 col-lg-3">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-4">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.pages}
                onPageChange={(p) => updateFilter('page', p.toString())}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Home;
