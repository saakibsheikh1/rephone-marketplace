import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserRound, Package, LogOut } from "lucide-react";
import { CustomerAuthContext } from "../context/customerAuth";
import { formatPrice } from "../data/products";
import api from "../services/api";

export default function Account() {
  const { user, token, logout } = useContext(CustomerAuthContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.getCustomerOrders(token)
      .then(result => {
        if (active) setOrders(result.orders);
      })
      .catch(err => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  function signOut() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <main className="container section">
      <div className="admin-header">
        <div>
          <h1>My Account</h1>
          <p>Welcome back, {user?.name}</p>
        </div>

        <button className="btn btn-outline" onClick={signOut}>
          <LogOut size={18} /> Logout
        </button>
      </div>

      <div className="customer-account-layout">
        <section className="customer-account-panel">
          <UserRound size={36} />
          <h2>My Profile</h2>

          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Mobile:</strong> {user?.phone}</p>

          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </section>

        <section className="customer-account-panel">
          <Package size={30} />
          <h2>My Orders ({orders.length})</h2>

          {loading && <p>Loading orders...</p>}
          {error && <p className="admin-error">{error}</p>}

          {!loading && !error && orders.length === 0 && (
            <div className="customer-empty-orders">
              <Package size={45} />
              <h3>No orders yet</h3>
              <p>Your purchases will appear here.</p>
              <Link to="/products" className="btn btn-primary">
                Shop Phones
              </Link>
            </div>
          )}

          {orders.map(order => (
            <article className="customer-order-card" key={order.orderId}>
              <div className="customer-order-heading">
                <strong>{order.orderId}</strong>
                <span className="stock-available">{order.status}</span>
              </div>

              <p className="customer-muted">
                {new Date(order.createdAt).toLocaleString("en-IN")}
              </p>

              {order.items?.map(item => (
                <div className="customer-order-item" key={item.id}>
                  <span>{item.name} x {item.quantity}</span>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              ))}

              <div className="customer-order-item">
                <strong>Total</strong>
                <strong>{formatPrice(order.total)}</strong>
              </div>

              <p className="customer-muted">{order.paymentMethod}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
