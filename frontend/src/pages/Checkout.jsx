import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, ShieldCheck } from "lucide-react";
import { CartContext } from "../context/cart";
import { InventoryContext } from "../context/inventory";
import { formatPrice } from "../data/products";
import api from "../services/api";
import { CustomerAuthContext } from "../context/customerAuth";

export default function Checkout() {
  const { user, token, logout } = useContext(CustomerAuthContext);
  const { cart, subtotal, clearCart } = useContext(CartContext);
  const { refreshProducts } = useContext(InventoryContext);

  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [customer, setCustomer] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  async function submit(event) {
    event.preventDefault();

    if (busy || !cart.length) return;

    setBusy(true);
    setError("");

    try {
      const result = await api.createOrder({
        customer,
        items: cart.map(item => ({
          id: String(item.id),
          quantity: item.quantity
        }))
      }, token);

      setOrder(result.order);
      clearCart();
      refreshProducts().catch(() => {});
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (order) {
    return (
      <main className="container section">
        <div className="success-card">
          <CheckCircle size={64} color="#059669" />
          <h1>Order Confirmed!</h1>
          <p>Your demo order has been saved in DynamoDB.</p>

          <div className="confirmation-details">
            <p>Order ID: {order.orderId}</p>
            <p>Total: {formatPrice(order.total)}</p>
            <p>Status: {order.status}</p>
            <p>Payment: {order.paymentMethod}</p>
          </div>

          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  if (!cart.length) {
    return (
      <main className="container empty-state">
        <h1>Your cart is empty</h1>
        <Link to="/products" className="btn btn-primary">
          Browse Products
        </Link>
      </main>
    );
  }

  return (
    <main className="container section">
      <h1>Secure Checkout</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h2>Delivery Details</h2>

          <p className="demo-notice">
            Demonstration only. Enter fictional customer details.
            No real payment or delivery will occur.
          </p>

          {error && <p className="admin-error">{error}</p>}

          <div className="form-grid">
            {[
              ["name", "Full Name"],
              ["email", "Email", "email"],
              ["phone", "Mobile Number", "tel", "[0-9]{10}"],
              ["address", "Address"],
              ["city", "City"],
              ["state", "State"],
              ["pincode", "PIN Code", "text", "[0-9]{6}"]
            ].map(([name, label, type, pattern]) => (
              <label key={name}>
                {label}
                <input
                  name={name}
                  type={type || "text"}
                  pattern={pattern}
                  value={customer[name]}
                  onChange={e => setCustomer(previous => ({
                    ...previous,
                    [name]: e.target.value
                  }))}
                  readOnly={name === "email"}
                  required
                />
              </label>
            ))}
          </div>

          <h3>Payment Method</h3>
          <p className="payment-option">Demo Cash on Delivery</p>

          <button className="btn btn-primary full-width" disabled={busy}>
            {busy ? "Placing Order..." : "Place Demo Order"}
          </button>
        </form>

        <aside className="order-summary">
          <h2>Order Summary</h2>

          {cart.map(item => (
            <div className="summary-row" key={item.id}>
              <span>{item.name} x {item.quantity}</span>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
          ))}

          <div className="summary-row summary-total">
            <strong>Total</strong>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <p className="secure-note">
            <ShieldCheck size={18} /> Server-validated order
          </p>
        </aside>
      </div>
    </main>
  );
}

