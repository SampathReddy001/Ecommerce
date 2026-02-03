const Order = require('../models/Order');
const Product = require('../models/Product');

/**
 * Order Controller
 * ─────────────────────────────────────────────────────────
 * Handles order creation, retrieval, and admin management.
 *
 * KEY CONCEPTS:
 * - Order creation validates product existence and calculates totals server-side
 *   (never trust client-side price calculations!)
 * - Stock is decremented when an order is placed
 * - Populate() is used to include referenced user data in queries
 */

// ─── Create Order ──────────────────────────────────────
// POST /api/orders (protected)
const createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No order items provided',
      });
    }

    // Validate products exist and calculate totals SERVER-SIDE
    // IMPORTANT: Never trust prices from the client!
    let itemsTotal = 0;
    const validatedItems = [];

    for (const item of orderItems) {
      const product = await Product.findById(item.product);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.product}`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      // Use server-side price (not client-provided price)
      validatedItems.push({
        product: product._id,
        seller: product.seller, // Track which seller this item belongs to
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      });

      itemsTotal += product.price * item.quantity;

      // Decrement stock
      product.stock -= item.quantity;
      await product.save();
    }

    // Calculate shipping and tax
    const shippingCost = itemsTotal > 100 ? 0 : 10; // Free shipping over $100
    const taxRate = 0.08; // 8% tax
    const tax = parseFloat((itemsTotal * taxRate).toFixed(2));
    const totalPrice = parseFloat((itemsTotal + shippingCost + tax).toFixed(2));

    // Create order
    const order = await Order.create({
      user: req.user._id,
      orderItems: validatedItems,
      shippingAddress,
      itemsTotal,
      shippingCost,
      tax,
      totalPrice,
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// ─── Get My Orders ─────────────────────────────────────
// GET /api/orders/myorders (protected)
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Order ──────────────────────────────────
// GET /api/orders/:id (protected)
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      'user',
      'name email'
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Ensure user can only see their own orders (unless admin)
    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// ─── Pay Order (Dummy Payment) ─────────────────────────
// PUT /api/orders/:id/pay (protected)
const payOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Verify ownership
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    // Mark as paid (dummy — no real payment processing)
    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'Processing';

    const updatedOrder = await order.save();
    res.json({ success: true, data: updatedOrder });
  } catch (error) {
    next(error);
  }
};

// ─── Get All Orders (Admin) ────────────────────────────
// GET /api/orders (admin)
const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: orders,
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

// ─── Update Order Status (Admin) ───────────────────────
// PUT /api/orders/:id/status (admin)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

// ─── Get Order Stats (Admin Dashboard) ─────────────────
// GET /api/orders/stats/summary (admin)
const getOrderStats = async (req, res, next) => {
  try {
    const [totalOrders, totalRevenue, statusCounts] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { isPaid: true } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        statusCounts: statusCounts.reduce((acc, { _id, count }) => {
          acc[_id] = count;
          return acc;
        }, {}),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Seller Orders ─────────────────────────────────
// GET /api/orders/seller/myorders (seller)
// Returns orders that contain at least one item from this seller
const getSellerOrders = async (req, res, next) => {
  try {
    // Find orders that have at least one item from this seller
    const orders = await Order.find({
      'orderItems.seller': req.user._id,
    })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    // Filter order items to only show this seller's items
    // and calculate seller-specific totals
    const sellerOrders = orders.map((order) => {
      const sellerItems = order.orderItems.filter(
        (item) => item.seller.toString() === req.user._id.toString()
      );
      const sellerTotal = sellerItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      return {
        _id: order._id,
        user: order.user,
        orderItems: sellerItems,
        sellerTotal: parseFloat(sellerTotal.toFixed(2)),
        status: order.status,
        isPaid: order.isPaid,
        paidAt: order.paidAt,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
      };
    });

    res.json({ success: true, data: sellerOrders });
  } catch (error) {
    next(error);
  }
};

// ─── Get Seller Stats ──────────────────────────────────
// GET /api/orders/seller/stats (seller)
const getSellerStats = async (req, res, next) => {
  try {
    // Get all orders containing this seller's items
    const orders = await Order.find({
      'orderItems.seller': req.user._id,
      isPaid: true,
    });

    let totalRevenue = 0;
    let totalItemsSold = 0;

    orders.forEach((order) => {
      order.orderItems.forEach((item) => {
        if (item.seller.toString() === req.user._id.toString()) {
          totalRevenue += item.price * item.quantity;
          totalItemsSold += item.quantity;
        }
      });
    });

    // Count products
    const Product = require('../models/Product');
    const totalProducts = await Product.countDocuments({ seller: req.user._id });

    res.json({
      success: true,
      data: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders: orders.length,
        totalItemsSold,
        totalProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrder,
  payOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
  getSellerOrders,
  getSellerStats,
};
