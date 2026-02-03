const Product = require('../models/Product');

/**
 * Product Controller
 * ─────────────────────────────────────────────────────────
 * CRUD operations + search/filter/sort/pagination
 * Now supports multi-vendor marketplace with seller ownership.
 *
 * KEY CONCEPTS:
 * - Products are linked to sellers
 * - Sellers can only edit/delete their own products
 * - Admins can edit/delete any product
 * - Products display seller information
 */

// ─── Get All Products (with search/filter/sort/pagination) ─────
// GET /api/products?keyword=phone&category=Electronics&seller=123&sort=price&page=1&limit=12
const getProducts = async (req, res, next) => {
  try {
    const {
      keyword,
      category,
      seller,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    // Build filter object dynamically
    const filter = {};

    // Search by keyword (name or description)
    if (keyword) {
      filter.name = { $regex: keyword, $options: 'i' }; // Case-insensitive
    }

    // Filter by category
    if (category) {
      filter.category = category;
    }

    // Filter by seller
    if (seller) {
      filter.seller = seller;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Build sort object
    let sortObj = { createdAt: -1 }; // Default: newest first
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };
    if (sort === 'rating') sortObj = { rating: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };

    // Pagination math
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit))); // Cap at 50
    const skip = (pageNum - 1) * limitNum;

    // Execute query with filter, sort, and pagination
    // Populate seller info (name and shop name)
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('seller', 'name shopName shopLogo')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Product ────────────────────────────────
// GET /api/products/:id
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name shopName shopDescription shopLogo');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// ─── Create Product (Seller/Admin) ─────────────────────
// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    // Assign the current user as the seller
    const productData = {
      ...req.body,
      seller: req.user._id,
    };

    const product = await Product.create(productData);

    // Populate seller info before returning
    await product.populate('seller', 'name shopName');

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Update Product (Seller/Admin) ─────────────────────
// PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check ownership: sellers can only update their own products
    // Admins can update any product
    if (
      req.user.role !== 'admin' &&
      product.seller.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own products',
      });
    }

    // Don't allow changing the seller
    delete req.body.seller;

    product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,            // Return the updated document
      runValidators: true,  // Run schema validators on update
    }).populate('seller', 'name shopName');

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Product (Seller/Admin) ─────────────────────
// DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check ownership: sellers can only delete their own products
    // Admins can delete any product
    if (
      req.user.role !== 'admin' &&
      product.seller.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own products',
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

// ─── Get All Categories ────────────────────────────────
// GET /api/products/categories/list
const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// ─── Get My Products (Seller) ──────────────────────────
// GET /api/products/seller/myproducts
const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: products,
      total: products.length,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Products by Seller (Public) ───────────────────
// GET /api/products/seller/:sellerId/products
const getSellerProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find({ seller: req.params.sellerId })
        .populate('seller', 'name shopName shopDescription shopLogo')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments({ seller: req.params.sellerId }),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getMyProducts,
  getSellerProducts,
};
