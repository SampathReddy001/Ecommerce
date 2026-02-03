import { createContext, useContext, useState, useCallback, useMemo } from 'react';

/**
 * Cart Context
 * ─────────────────────────────────────────────────────────
 * Manages shopping cart state entirely on the frontend.
 * Cart data persists in localStorage so it survives page refreshes.
 *
 * CART ITEM SHAPE:
 * {
 *   product: "mongoObjectId",
 *   name: "Product Name",
 *   price: 29.99,
 *   image: "https://...",
 *   stock: 50,
 *   quantity: 2,
 * }
 *
 * WHY CLIENT-SIDE CART?
 * - Simpler to implement (no extra API calls)
 * - Works for guest users too (no login required to add to cart)
 * - Good enough for most e-commerce sites
 * - Can be extended to sync with backend if needed
 */

const CartContext = createContext(null);

// Helper: Load cart from localStorage
const loadCart = () => {
  try {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

// Helper: Save cart to localStorage
const saveCart = (items) => {
  localStorage.setItem('cart', JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(loadCart);

  // ─── Add Item to Cart ──────────────────────────────
  // If item exists, increment quantity. Otherwise, add new item.
  const addToCart = useCallback((product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product === product._id);
      let updated;

      if (existing) {
        // Don't exceed stock
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        updated = prev.map((item) =>
          item.product === product._id ? { ...item, quantity: newQty } : item
        );
      } else {
        updated = [
          ...prev,
          {
            product: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            stock: product.stock,
            quantity: Math.min(quantity, product.stock),
          },
        ];
      }

      saveCart(updated);
      return updated;
    });
  }, []);

  // ─── Remove Item from Cart ─────────────────────────
  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => {
      const updated = prev.filter((item) => item.product !== productId);
      saveCart(updated);
      return updated;
    });
  }, []);

  // ─── Update Item Quantity ──────────────────────────
  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return;

    setCartItems((prev) => {
      const updated = prev.map((item) =>
        item.product === productId
          ? { ...item, quantity: Math.min(quantity, item.stock) }
          : item
      );
      saveCart(updated);
      return updated;
    });
  }, []);

  // ─── Clear Entire Cart ─────────────────────────────
  const clearCart = useCallback(() => {
    setCartItems([]);
    localStorage.removeItem('cart');
  }, []);

  // ─── Computed Values (memoized for performance) ────
  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () =>
      parseFloat(
        cartItems
          .reduce((sum, item) => sum + item.price * item.quantity, 0)
          .toFixed(2)
      ),
    [cartItems]
  );

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Custom hook
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
