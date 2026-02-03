/**
 * Seed Script
 * ─────────────────────────────────────────────────────────
 * Populates the database with users (including sellers) and sample products.
 * Run with: npm run seed (or: node seed.js)
 *
 * WARNING: This clears existing users, products, and orders!
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
      shopName: 'ShopHub Official',
      shopDescription: 'Official ShopHub store',
    });
    console.log(`Admin user created: ${admin.email} (password: admin123)`);

    // Create seller user
    const seller = await User.create({
      name: 'Tech Store',
      email: 'seller@example.com',
      password: 'seller123',
      role: 'seller',
      shopName: 'TechZone Electronics',
      shopDescription: 'Your one-stop shop for all electronics and gadgets. Quality products at competitive prices!',
    });
    console.log(`Seller user created: ${seller.email} (password: seller123)`);

    // Create another seller
    const seller2 = await User.create({
      name: 'Fashion Hub',
      email: 'fashion@example.com',
      password: 'seller123',
      role: 'seller',
      shopName: 'Fashion Forward',
      shopDescription: 'Trendy clothing and accessories for the modern lifestyle.',
    });
    console.log(`Seller user created: ${seller2.email} (password: seller123)`);

    // Create regular user
    const user = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'user123',
      role: 'user',
    });
    console.log(`Sample user created: ${user.email} (password: user123)`);

    // Create products with seller references
    const sampleProducts = [
      // TechZone Electronics products (seller)
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'Premium noise-cancelling headphones with 30-hour battery life. Features deep bass, comfortable over-ear design, and built-in microphone for calls.',
        price: 79.99,
        image: 'https://placehold.co/400x400/1a1a2e/eee?text=Headphones',
        category: 'Electronics',
        stock: 50,
        rating: 4.5,
        numReviews: 128,
        featured: true,
        seller: seller._id,
      },
      {
        name: 'Mechanical Gaming Keyboard',
        description: 'RGB backlit mechanical keyboard with Cherry MX Blue switches. Full-size layout with dedicated media controls and USB passthrough.',
        price: 129.99,
        image: 'https://placehold.co/400x400/16213e/eee?text=Keyboard',
        category: 'Electronics',
        stock: 35,
        rating: 4.7,
        numReviews: 256,
        featured: true,
        seller: seller._id,
      },
      {
        name: 'Wireless Mouse Ergonomic',
        description: 'Ergonomic vertical wireless mouse designed to reduce wrist strain. 6 programmable buttons, adjustable DPI up to 4000.',
        price: 29.99,
        image: 'https://placehold.co/400x400/16213e/eee?text=Mouse',
        category: 'Electronics',
        stock: 60,
        rating: 4.1,
        numReviews: 73,
        seller: seller._id,
      },
      {
        name: 'Smart LED Desk Lamp',
        description: 'Adjustable LED desk lamp with 5 color temperatures, 10 brightness levels, USB charging port, and 60-minute auto-off timer.',
        price: 45.99,
        image: 'https://placehold.co/400x400/0a1128/eee?text=Lamp',
        category: 'Home & Garden',
        stock: 90,
        rating: 4.3,
        numReviews: 67,
        seller: seller._id,
      },

      // Fashion Forward products (seller2)
      {
        name: 'Slim Fit Cotton T-Shirt',
        description: 'Classic crew-neck t-shirt made from 100% organic cotton. Pre-shrunk fabric for a consistent fit wash after wash.',
        price: 24.99,
        image: 'https://placehold.co/400x400/0f3460/eee?text=T-Shirt',
        category: 'Clothing',
        stock: 200,
        rating: 4.2,
        numReviews: 89,
        seller: seller2._id,
      },
      {
        name: 'Denim Jacket Classic',
        description: 'Classic fit denim jacket with button closure. Vintage wash with slight distressing. Two chest pockets and two side pockets.',
        price: 69.99,
        image: 'https://placehold.co/400x400/533483/eee?text=Jacket',
        category: 'Clothing',
        stock: 45,
        rating: 4.3,
        numReviews: 156,
        seller: seller2._id,
      },

      // Admin store products
      {
        name: 'Running Shoes Pro',
        description: 'Lightweight running shoes with responsive cushioning and breathable mesh upper. Ideal for daily training and long-distance runs.',
        price: 119.99,
        image: 'https://placehold.co/400x400/533483/eee?text=Shoes',
        category: 'Sports',
        stock: 75,
        rating: 4.6,
        numReviews: 312,
        featured: true,
        seller: admin._id,
      },
      {
        name: 'JavaScript: The Definitive Guide',
        description: 'Comprehensive guide to the JavaScript language. Covers ES2020+ features, async programming, iterators, generators, and more.',
        price: 39.99,
        image: 'https://placehold.co/400x400/e94560/eee?text=JS+Book',
        category: 'Books',
        stock: 120,
        rating: 4.8,
        numReviews: 445,
        seller: admin._id,
      },
      {
        name: 'Yoga Mat Premium',
        description: 'Extra thick 6mm yoga mat with non-slip texture. Made from eco-friendly TPE material. Includes carrying strap.',
        price: 34.99,
        image: 'https://placehold.co/400x400/1a1a2e/eee?text=Yoga+Mat',
        category: 'Sports',
        stock: 150,
        rating: 4.4,
        numReviews: 198,
        seller: admin._id,
      },
      {
        name: 'Stainless Steel Water Bottle',
        description: 'Double-wall vacuum insulated water bottle. Keeps drinks cold 24 hours or hot 12 hours. BPA-free, 750ml capacity.',
        price: 19.99,
        image: 'https://placehold.co/400x400/0f3460/eee?text=Bottle',
        category: 'Sports',
        stock: 300,
        rating: 4.6,
        numReviews: 521,
        seller: admin._id,
      },
      {
        name: 'Indoor Herb Garden Kit',
        description: 'Self-watering indoor herb garden with LED grow light. Includes basil, mint, and parsley seed pods. Grows year-round.',
        price: 59.99,
        image: 'https://placehold.co/400x400/e94560/eee?text=Garden+Kit',
        category: 'Home & Garden',
        stock: 40,
        rating: 4.0,
        numReviews: 34,
        seller: admin._id,
      },
      {
        name: 'Clean Code by Robert C. Martin',
        description: 'A handbook of agile software craftsmanship. Essential reading for any developer who wants to write better, more maintainable code.',
        price: 34.99,
        image: 'https://placehold.co/400x400/0a1128/eee?text=Clean+Code',
        category: 'Books',
        stock: 80,
        rating: 4.7,
        numReviews: 892,
        featured: true,
        seller: admin._id,
      },
    ];

    const products = await Product.insertMany(sampleProducts);
    console.log(`${products.length} products created`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('   Admin:  admin@example.com / admin123');
    console.log('   Seller: seller@example.com / seller123 (TechZone Electronics)');
    console.log('   Seller: fashion@example.com / seller123 (Fashion Forward)');
    console.log('   User:   john@example.com / user123\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedDB();
