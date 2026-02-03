# ShopHub — Full-Stack E-Commerce Platform

A complete e-commerce platform built for learning modern full-stack development.
Every file is heavily commented to explain **what** the code does and **why**.

---

## Tech Stack

| Layer      | Technologies                                           |
|------------|--------------------------------------------------------|
| Frontend   | React 18, React Router 6, Axios, Bootstrap 5, Context API |
| Backend    | Node.js, Express 4, MongoDB, Mongoose 8               |
| Auth       | JWT (jsonwebtoken), bcryptjs                           |
| Validation | express-validator                                      |
| Dev Tools  | nodemon, morgan (HTTP logging), dotenv                 |

---

## Project Structure

```
ecommerce-platform/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/              # Business logic (MVC "C")
│   │   ├── authController.js     # Register, Login, GetMe
│   │   ├── productController.js  # CRUD + search/filter/paginate
│   │   ├── orderController.js    # Orders + dummy payment + admin stats
│   │   └── userController.js     # Profile management
│   ├── middleware/
│   │   ├── auth.js               # JWT verification
│   │   ├── admin.js              # Admin role check
│   │   ├── errorHandler.js       # Centralized error handling
│   │   └── validate.js           # express-validator rules
│   ├── models/                   # Mongoose schemas (MVC "M")
│   │   ├── User.js               # User with password hashing
│   │   ├── Product.js            # Product with text index
│   │   └── Order.js              # Order with embedded items
│   ├── routes/                   # Route definitions (MVC "V" entry points)
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   └── users.js
│   ├── seed.js                   # Database seeder script
│   ├── server.js                 # Express app entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/           # Reusable UI components
    │   │   ├── Navbar.js         # Auth-aware navigation
    │   │   ├── ProtectedRoute.js # Auth guard
    │   │   ├── AdminRoute.js     # Admin guard
    │   │   ├── ProductCard.js    # Product grid card
    │   │   ├── Rating.js         # Star rating display
    │   │   ├── Pagination.js     # Page navigation
    │   │   ├── Loading.js        # Spinner
    │   │   └── Message.js        # Alert component
    │   ├── context/              # Global state (React Context)
    │   │   ├── AuthContext.js    # User auth + JWT management
    │   │   └── CartContext.js    # Shopping cart + localStorage
    │   ├── pages/                # Page components (route targets)
    │   │   ├── Home.js           # Product listing + search/filter
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── ProductDetails.js
    │   │   ├── Cart.js
    │   │   ├── Checkout.js       # Multi-step checkout + dummy pay
    │   │   ├── OrderHistory.js
    │   │   ├── OrderDetails.js
    │   │   ├── Profile.js
    │   │   └── admin/
    │   │       ├── Dashboard.js  # Stats + recent orders
    │   │       ├── Products.js   # Product CRUD table
    │   │       ├── ProductForm.js # Add/Edit product form
    │   │       └── Orders.js     # Order status management
    │   ├── services/             # API call layer
    │   │   ├── api.js            # Axios instance + interceptors
    │   │   ├── authService.js
    │   │   ├── productService.js
    │   │   ├── orderService.js
    │   │   └── userService.js
    │   ├── styles/
    │   │   └── custom.css
    │   ├── App.js                # Route configuration
    │   └── index.js              # React entry point + providers
    └── package.json
```

---

## Setup Instructions

### Prerequisites
- **Node.js** 18+ → [nodejs.org](https://nodejs.org)
- **MongoDB** → local install or free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone and Install

```bash
# Backend
cd backend
cp .env.example .env       # Edit .env with your MongoDB URI
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce   # or your Atlas URI
JWT_SECRET=pick_a_strong_random_string_here
JWT_EXPIRE=7d
```

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- **Admin account:** admin@example.com / admin123
- **User account:** john@example.com / user123
- **12 sample products** across multiple categories

### 4. Start the App

```bash
# Terminal 1 — Backend
cd backend
npm run dev          # Starts on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm start            # Starts on http://localhost:3000
```

---

## API Endpoint Reference

### Authentication
| Method | Endpoint           | Auth | Description            |
|--------|--------------------|------|------------------------|
| POST   | /api/auth/register | No   | Create new user        |
| POST   | /api/auth/login    | No   | Login, receive JWT     |
| GET    | /api/auth/me       | Yes  | Get current user info  |

### Products
| Method | Endpoint                     | Auth  | Description                    |
|--------|------------------------------|-------|--------------------------------|
| GET    | /api/products                | No    | List products (search/filter)  |
| GET    | /api/products/categories/list| No    | Get all category names         |
| GET    | /api/products/:id            | No    | Get single product             |
| POST   | /api/products                | Admin | Create product                 |
| PUT    | /api/products/:id            | Admin | Update product                 |
| DELETE | /api/products/:id            | Admin | Delete product                 |

**Query Parameters for GET /api/products:**
- `keyword` — search by name (regex, case-insensitive)
- `category` — filter by exact category name
- `minPrice` / `maxPrice` — price range
- `sort` — `newest`, `price_asc`, `price_desc`, `rating`
- `page` / `limit` — pagination (default: page=1, limit=12)

### Orders
| Method | Endpoint                    | Auth  | Description              |
|--------|-----------------------------|-------|--------------------------|
| POST   | /api/orders                 | User  | Create order             |
| GET    | /api/orders/myorders        | User  | Get my orders            |
| GET    | /api/orders/:id             | User  | Get order details        |
| PUT    | /api/orders/:id/pay         | User  | Mark order as paid       |
| GET    | /api/orders                 | Admin | Get all orders           |
| GET    | /api/orders/stats/summary   | Admin | Dashboard statistics     |
| PUT    | /api/orders/:id/status      | Admin | Update order status      |

### Users
| Method | Endpoint            | Auth  | Description          |
|--------|---------------------|-------|----------------------|
| GET    | /api/users/profile  | User  | Get my profile       |
| PUT    | /api/users/profile  | User  | Update my profile    |
| GET    | /api/users          | Admin | List all users       |

---

## Database Schema

### User
```
{
  name:      String (required, max 50)
  email:     String (required, unique, lowercase)
  password:  String (required, min 6, hashed with bcrypt)
  role:      String (enum: "user" | "admin", default: "user")
  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

### Product
```
{
  name:        String (required, max 200)
  description: String (required, max 2000)
  price:       Number (required, min 0)
  image:       String (URL)
  category:    String (enum: Electronics|Clothing|Books|Home & Garden|Sports|Toys|Other)
  stock:       Number (required, min 0)
  rating:      Number (0-5, default 0)
  numReviews:  Number (default 0)
  featured:    Boolean (default false)
  createdAt:   Date (auto)
}
Indexes: text index on (name, description), compound on (category, price)
```

### Order
```
{
  user:            ObjectId → User (required)
  orderItems: [{
    product:       ObjectId → Product
    name:          String
    price:         Number
    quantity:      Number (min 1)
    image:         String
  }]
  shippingAddress: {
    fullName:      String
    address:       String
    city:          String
    state:         String
    zipCode:       String
    country:       String (default "US")
  }
  itemsTotal:      Number
  shippingCost:    Number (free over $100)
  tax:             Number (8%)
  totalPrice:      Number
  isPaid:          Boolean (default false)
  paidAt:          Date
  status:          String (enum: Pending|Processing|Shipped|Delivered|Cancelled)
  createdAt:       Date (auto)
}
Index: compound on (user, createdAt desc)
```

---

## JWT Authentication Flow

```
┌──────────┐                         ┌──────────┐                    ┌──────────┐
│  Browser  │                         │  Express  │                    │ MongoDB  │
└─────┬─────┘                         └─────┬─────┘                    └─────┬────┘
      │                                     │                                │
      │  1. POST /api/auth/login            │                                │
      │     { email, password }             │                                │
      │────────────────────────────────────►│                                │
      │                                     │  2. Find user by email         │
      │                                     │───────────────────────────────►│
      │                                     │◄───────────────────────────────│
      │                                     │                                │
      │                                     │  3. bcrypt.compare(password)   │
      │                                     │     ✓ Match                    │
      │                                     │                                │
      │                                     │  4. jwt.sign({ id, role },     │
      │                                     │     JWT_SECRET, { expiresIn }) │
      │                                     │                                │
      │  5. Response:                       │                                │
      │     { token: "eyJhbG...", user }    │                                │
      │◄────────────────────────────────────│                                │
      │                                     │                                │
      │  6. Store token in localStorage     │                                │
      │                                     │                                │
      │  7. GET /api/orders/myorders        │                                │
      │     Header: Authorization:          │                                │
      │     Bearer eyJhbG...                │                                │
      │────────────────────────────────────►│                                │
      │                                     │  8. auth middleware:           │
      │                                     │     jwt.verify(token, SECRET)  │
      │                                     │     → { id, role }            │
      │                                     │                                │
      │                                     │  9. User.findById(decoded.id)  │
      │                                     │───────────────────────────────►│
      │                                     │◄───────────────────────────────│
      │                                     │                                │
      │                                     │  10. req.user = user           │
      │                                     │      → call controller         │
      │                                     │                                │
      │  11. Response: { orders: [...] }    │                                │
      │◄────────────────────────────────────│                                │
```

**Key points:**
- Token is stateless — the server doesn't store sessions
- Token payload contains `id` and `role` for quick authorization
- Axios interceptor automatically attaches the token to every request
- Response interceptor auto-logs out on 401 (expired/invalid token)
- Password is NEVER stored in plain text (bcrypt hash with 10 salt rounds)

---

## Architecture Decisions

### Why MVC on the Backend?
**Models** (Mongoose schemas) define data structure and validation.
**Controllers** contain business logic (what happens when a request comes in).
**Routes** map HTTP methods + URLs to controllers and apply middleware.
This separation makes it easy to find, test, and modify any piece independently.

### Why Context API instead of Redux?
For an app this size, Context + useReducer is sufficient and avoids the boilerplate
of Redux. The tradeoff: Context re-renders all consumers when state changes.
For large apps with complex state, Redux or Zustand would be better.

### Why Client-Side Cart?
The cart is stored in React Context + localStorage. This is simpler (no extra API calls),
works for guest users (no login needed to browse and add items), and persists across
page refreshes. The tradeoff: cart doesn't sync across devices.

### Why Server-Side Price Calculation?
When creating an order, the backend re-fetches product prices from the database.
We NEVER trust prices sent from the frontend — a user could tamper with them using
browser dev tools.

---

## Scalability Tips

### 1. Database
- **Indexes**: Already added text index for search and compound indexes for common queries.
  Add more indexes as you identify slow queries (use MongoDB's `explain()`).
- **Connection Pooling**: Mongoose handles this by default (pool size: 5).
  Increase with `mongoose.connect(URI, { maxPoolSize: 10 })` for high traffic.
- **Read Replicas**: Use MongoDB Atlas to add read replicas for heavy read workloads.

### 2. API Performance
- **Pagination**: Already implemented. Never return unbounded result sets.
- **Caching**: Add Redis for caching product listings (invalidate on product update).
- **Rate Limiting**: Add `express-rate-limit` to prevent abuse.
  ```js
  const rateLimit = require('express-rate-limit');
  app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
  ```
- **Compression**: Add `compression` middleware to gzip responses.

### 3. Security
- **Helmet**: Add `helmet` middleware for security headers.
- **CORS**: Restrict to your frontend domain in production.
- **Input Sanitization**: Add `express-mongo-sanitize` to prevent NoSQL injection.
- **HTTPS**: Always use HTTPS in production (handled by your hosting provider).

### 4. Frontend
- **Code Splitting**: React.lazy() + Suspense for admin pages (loaded only when needed).
  ```jsx
  const Dashboard = React.lazy(() => import('./pages/admin/Dashboard'));
  ```
- **Image Optimization**: Use a CDN (Cloudinary, AWS CloudFront) for product images.
- **Memoization**: Use React.memo, useMemo, useCallback to prevent unnecessary re-renders.

### 5. Deployment
- **Backend**: Deploy to Railway, Render, AWS EC2, or DigitalOcean.
- **Frontend**: Deploy to Vercel, Netlify, or serve as static files from the backend.
- **Database**: Use MongoDB Atlas (managed, auto-scaling, backups).
- **Environment**: Never commit `.env` — use platform-specific env var management.

### 6. Next Steps for Production
- [ ] Add image upload (Cloudinary/S3 instead of URLs)
- [ ] Add real payment gateway (Stripe)
- [ ] Add product reviews/ratings system
- [ ] Add email notifications (SendGrid/SES)
- [ ] Add unit + integration tests (Jest, Supertest)
- [ ] Set up CI/CD pipeline (GitHub Actions)
- [ ] Add logging service (Winston + log aggregator)
- [ ] Implement refresh tokens for better security

---

## Learning Roadmap

This project teaches you the following technologies and concepts:

1. **React** — Components, hooks (useState, useEffect, useContext, useCallback, useMemo), routing, forms
2. **HTML/CSS/Bootstrap** — Responsive layout, grid system, components, utility classes
3. **Axios** — HTTP client, interceptors, error handling
4. **React Router** — Client-side routing, protected routes, URL params, search params
5. **Node.js/Express** — Server setup, middleware, routing, error handling
6. **MongoDB/Mongoose** — Schema design, CRUD, indexing, aggregation, population
7. **JWT** — Stateless authentication, token generation/verification, middleware
8. **bcrypt** — Password hashing, salting, comparison
9. **REST API Design** — Resource-based URLs, HTTP methods, status codes, pagination
10. **MVC Pattern** — Separation of concerns, clean architecture
11. **Context API** — Global state management without Redux
12. **Validation** — Client-side and server-side input validation
13. **Error Handling** — Centralized error handler, async/await with try/catch
14. **Role-Based Access Control** — Admin vs. user permissions
