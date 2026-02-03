const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * User Schema
 * ─────────────────────────────────────────────────────────
 * Fields: name, email, password, role, shop info (for sellers)
 *
 * ROLES:
 * - user: Can browse and buy products
 * - seller: Can sell products + all user abilities
 * - admin: Full access to everything
 *
 * KEY CONCEPTS:
 * - Pre-save hook: Automatically hashes password before saving
 * - Instance method: comparePassword() for login verification
 * - Instance method: generateToken() creates a signed JWT
 * - The password field is excluded from queries by default (select: false)
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password in queries by default
    },
    role: {
      type: String,
      enum: ['user', 'seller', 'admin'],
      default: 'user',
    },
    // ─── Seller-specific fields ────────────────────────
    shopName: {
      type: String,
      trim: true,
      maxlength: [100, 'Shop name cannot exceed 100 characters'],
    },
    shopDescription: {
      type: String,
      maxlength: [500, 'Shop description cannot exceed 500 characters'],
    },
    shopLogo: {
      type: String, // URL to shop logo
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: Check if user is a seller
userSchema.virtual('isSeller').get(function () {
  return this.role === 'seller' || this.role === 'admin';
});

/**
 * Pre-save middleware: Hash password before saving
 * - Only runs if the password field was modified
 * - bcrypt.genSalt(10) = 10 rounds of salting (industry standard)
 */
userSchema.pre('save', async function (next) {
  // Skip if password wasn't modified (e.g., updating name/email)
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Compare entered password with hashed password in DB
 * @param {string} candidatePassword - Plain text password from login form
 * @returns {boolean} True if passwords match
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Generate a signed JWT token
 * - Payload contains user id and role
 * - Signed with JWT_SECRET from environment
 * - Expires based on JWT_EXPIRE (default: 7d)
 */
userSchema.methods.generateToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

module.exports = mongoose.model('User', userSchema);
