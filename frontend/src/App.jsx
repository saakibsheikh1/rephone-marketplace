import { useContext } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";

import AuthProvider from "./context/AuthContext";
import CustomerAuthProvider from "./context/CustomerAuthContext";
import CartProvider from "./context/CartContext";
import InventoryProvider from "./context/InventoryContext";

import { CartContext } from "./context/cart";
import { InventoryContext } from "./context/inventory";

import "./App.css";
import "./styles/customer-auth.css";

function NotFound() {
  return (
    <main className="container empty-state">
      <h1>Page Not Found</h1>
      <Link to="/" className="btn btn-primary">Back to Home</Link>
    </main>
  );
}

function AppContent() {
  const { cartCount, addToCart } = useContext(CartContext);
  const { loading, error, refreshProducts } = useContext(InventoryContext);

  return (
    <>
      <Navbar cartCount={cartCount} />

      {loading ? (
        <main className="container empty-state">
          <h2>Loading products...</h2>
        </main>
      ) : error ? (
        <main className="container empty-state">
          <h2>Backend connection unavailable</h2>
          <p>{error}</p>
          <button className="btn btn-primary"
            onClick={() => refreshProducts().catch(() => {})}>
            Retry Connection
          </button>
        </main>
      ) : (
        <Routes>
          <Route path="/" element={<Home onAddToCart={addToCart} />} />
          <Route path="/products"
            element={<Products onAddToCart={addToCart} />} />
          <Route path="/products/:id"
            element={<ProductDetails onAddToCart={addToCart} />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />

          <Route path="/account" element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      )}

      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CustomerAuthProvider>
          <InventoryProvider>
            <CartProvider>
              <AppContent />
            </CartProvider>
          </InventoryProvider>
        </CustomerAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
