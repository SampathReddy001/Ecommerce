import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import productService from '../services/productService';
import userService from '../services/userService';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';
import Message from '../components/Message';

/**
 * Shop Page
 * ─────────────────────────────────────────────────────────
 * Public page showing a seller's shop and their products.
 * Accessible at /shop/:sellerId
 */
const Shop = () => {
  const { sellerId } = useParams();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchShopData = async () => {
      setLoading(true);
      setError('');
      try {
        const [sellerData, productsData] = await Promise.all([
          userService.getSellerInfo(sellerId),
          productService.getSellerProducts(sellerId, { page, limit: 12 }),
        ]);

        setSeller(sellerData.data);
        setProducts(productsData.data);
        setPagination(productsData.pagination);
      } catch (err) {
        setError('Shop not found');
      } finally {
        setLoading(false);
      }
    };
    fetchShopData();
  }, [sellerId, page]);

  if (loading) return <Loading />;
  if (error) {
    return (
      <div className="container mt-4">
        <Message variant="danger">{error}</Message>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Shop Header */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-auto">
              {seller?.shopLogo ? (
                <img
                  src={seller.shopLogo}
                  alt={seller.shopName}
                  className="rounded-circle"
                  style={{ width: 80, height: 80, objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <div
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                  style={{ width: 80, height: 80, fontSize: '2rem' }}
                >
                  <i className="bi bi-shop"></i>
                </div>
              )}
            </div>
            <div className="col">
              <h2 className="mb-1">{seller?.shopName}</h2>
              <p className="text-muted mb-2">
                <i className="bi bi-person me-1"></i>
                {seller?.name}
              </p>
              {seller?.shopDescription && (
                <p className="mb-0">{seller.shopDescription}</p>
              )}
            </div>
            <div className="col-auto text-end">
              <div className="text-muted small">Member since</div>
              <div>{new Date(seller?.createdAt).toLocaleDateString()}</div>
              <div className="mt-2">
                <span className="badge bg-primary">
                  {pagination.total || 0} Products
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      {products.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-box-seam fs-1 text-muted"></i>
          <p className="mt-3 text-muted">This shop has no products yet.</p>
        </div>
      ) : (
        <>
          <div className="row g-4">
            {products.map((product) => (
              <div key={product._id} className="col-6 col-md-4 col-lg-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default Shop;
