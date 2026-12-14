import { useContext } from "react";
import { Link } from "react-router-dom";

import {
  ShoppingCart,
  Smartphone,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  ShieldCheck
} from "lucide-react";

import { CartContext } from "../context/cart";
import { formatPrice } from "../data/products";

export default function Cart() {
  const {
    cart,
    cartCount,
    subtotal,
    savings,
    updateQuantity,
    removeFromCart,
    clearCart
  } = useContext(CartContext);

  if (cart.length === 0) {
    return (
      <main className="container empty-state">
        <ShoppingCart size={70} />
        <h1>Your cart is empty</h1>
        <p>Discover our collection of refurbished smartphones.</p>
        <Link to="/products" className="btn btn-primary">
          Continue Shopping <ArrowRight size={18} />
        </Link>
      </main>
    );
  }

  return (
    <main className="container section">
      <div className="section-heading">
        <div>
          <h1>Shopping Cart</h1>
          <p>{cartCount} items in your cart</p>
        </div>

        <button className="reset-btn" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <article className="cart-item" key={item.id}>
              <Link
                to={`/products/${item.id}`}
                className="cart-image"
              >
                <Smartphone size={45} />

                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </Link>

              <div className="cart-item-info">
                <Link to={`/products/${item.id}`}>
                  <h3>{item.name}</h3>
                </Link>

                <p>{item.storage} - {item.condition}</p>

                <strong>{formatPrice(item.price)}</strong>

                <div className="quantity-control">
                  <button
                    aria-label="Decrease quantity"
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      updateQuantity(item.id, item.quantity - 1)
                    }
                  >
                    <Minus size={16} />
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    aria-label="Increase quantity"
                    disabled={item.quantity >= item.stock}
                    onClick={() =>
                      updateQuantity(item.id, item.quantity + 1)
                    }
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div className="cart-item-end">
                <strong>
                  {formatPrice(item.price * item.quantity)}
                </strong>

                <button
                  className="remove-btn"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeFromCart(item.id)}
                >
                  <Trash2 size={19} />
                </button>
              </div>
            </article>
          ))}

          <Link to="/products" className="back-link">
            Continue Shopping
          </Link>
        </div>

        <aside className="order-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <strong className="savings">FREE</strong>
          </div>

          <div className="summary-row">
            <span>Total Savings</span>
            <strong className="savings">
              {formatPrice(savings)}
            </strong>
          </div>

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <Link
            to="/checkout"
            className="btn btn-primary full-width"
          >
            Proceed to Checkout <ArrowRight size={18} />
          </Link>

          <p className="secure-note">
            <ShieldCheck size={18} />
            Simulated checkout. No real payments.
          </p>
        </aside>
      </div>
    </main>
  );
}
