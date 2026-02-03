const mongoose = require('mongoose');

/**
 * Product Schema
 * ─────────────────────────────────────────────────────────
 * Fields: name, description, price, image, category, stock, rating, numReviews, seller
 *
 * KEY CONCEPTS:
 * - seller field: References the User who is selling this product
 * - Text index on name + description for full-text search
 * - Virtuals for computed fields (inStock)
 * - Category uses enum for data consistency
 */
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    image: {
      type: String,
      default: 'https://placehold.co/400x400?text=No+Image',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Other'],
        message: '{VALUE} is not a valid category',
      },
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    // ─── Seller Reference ──────────────────────────────
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller is required'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },   // Include virtuals when converting to JSON
    toObject: { virtuals: true },
  }
);

// Virtual: computed field - not stored in DB
productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

// Text index for search functionality (enables $text queries)
productSchema.index({ name: 'text', description: 'text' });

// Compound index for common query patterns (category + price sorting)
productSchema.index({ category: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);
