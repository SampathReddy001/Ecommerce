import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './styles/custom.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

/**
 * Entry Point
 * ─────────────────────────────────────────────────────────
 * Wraps the app with:
 * 1. BrowserRouter — enables client-side routing
 * 2. AuthProvider  — global auth state (user, token, login/logout)
 * 3. CartProvider  — global cart state (items, add/remove/clear)
 *
 * Provider order matters: Auth wraps Cart because Cart might
 * need auth context in future (e.g., syncing cart to backend).
 */
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
