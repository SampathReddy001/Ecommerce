const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load env vars BEFORE anything else uses them
dotenv.config();

// Route imports
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');

const app = express();

// ─── Connect to MongoDB ──────────────────────────────────────────
connectDB();

// ─── Global Middleware ───────────────────────────────────────────
app.use(cors());                    // Enable CORS for frontend
app.use(express.json());            // Parse JSON request bodies
app.use(morgan('dev'));             // HTTP request logging

// ─── API Routes ──────────────────────────────────────────────────
// Each route file handles a specific resource
app.use('/api/auth', authRoutes);       // Register, Login, Get profile
app.use('/api/products', productRoutes); // CRUD products + search
app.use('/api/orders', orderRoutes);     // Create/read orders
app.use('/api/users', userRoutes);       // User profile management

// ─── Health Check ────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ─── Centralized Error Handler (must be LAST middleware) ─────────
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});
