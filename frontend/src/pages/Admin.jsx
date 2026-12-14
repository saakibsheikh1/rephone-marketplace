import { useContext, useState } from "react";
import { InventoryContext } from "../context/inventory";
import { AuthContext } from "../context/auth";
import { formatPrice } from "../data/products";
import api from "../services/api";
import AdminLogin from "./AdminLogin";
import AdminCustomers from "./AdminCustomers";

const emptyProduct = {
  name: "",
  brand: "Apple",
  price: "",
  originalPrice: "",
  storage: "128GB",
  ram: "8GB",
  color: "",
  condition: "Excellent",
  batteryHealth: 95,
  stock: 1,
  warranty: "6 Months",
  image: "",
  description: ""
};

export default function Admin() {
  const { isAuthenticated, token, logout } = useContext(AuthContext);

  const {
    products, stats, addProduct,
    updateProduct, deleteProduct
  } = useContext(InventoryContext);

  const [form, setForm] = useState(emptyProduct);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [showCustomers, setShowCustomers] = useState(false);
  const [customerData, setCustomerData] = useState(null);
  const [customerBusy, setCustomerBusy] = useState(false);

  function logoutAdmin() {
    setCustomerData(null);
    setOrders([]);
    setShowCustomers(false);
    setShowOrders(false);
    setMessage("");
    logout();
  }

  if (!isAuthenticated) return <AdminLogin />;

  function change(event) {
    setForm(previous => ({
      ...previous,
      [event.target.name]: event.target.value
    }));
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      if (editing) {
        await updateProduct(editing, form);
      } else {
        await addProduct(form);
      }

      setMessage("Product saved successfully");
      setForm(emptyProduct);
      setEditing(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  function edit(product) {
    setEditing(product.id);
    setForm(product);
    setShowOrders(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id) {
    if (!window.confirm("Delete this product?")) return;

    try {
      await deleteProduct(id);
      setMessage("Product deleted successfully");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadOrders() {
    try {
      const result = await api.getOrders(token);
      setOrders(result.orders);
      setShowCustomers(false);
      setShowOrders(true);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadCustomers() {
    setCustomerBusy(true);
    setMessage("");

    try {
      const result = await api.getCustomers(token);
      setCustomerData(result);
      setShowOrders(false);
      setShowCustomers(true);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        logoutAdmin();
        return;
      }

      setMessage(error.message);
    } finally {
      setCustomerBusy(false);
    }
  }

  const filtered = products.filter(p =>
    `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="container section">
      <div className="admin-header">
        <div>
          <h1>RePhone Admin Dashboard</h1>
          <p>Live DynamoDB inventory management</p>
        </div>

        <div className="admin-actions">
          <button className="btn btn-outline"
            onClick={() => {
              setShowOrders(false);
              setShowCustomers(false);
            }}>Products</button>
          <button className="btn btn-outline"
            onClick={loadOrders}>Orders</button>

          <button className="btn btn-outline"
            onClick={loadCustomers}
            disabled={customerBusy}>
            {customerBusy ? "Loading..." : "Customers"}
          </button>
          <button className="btn btn-primary"
            onClick={logoutAdmin}>Logout</button>
        </div>
      </div>

      <div className="admin-stats">
        {[
          ["Products", stats.totalProducts],
          ["Total Stock", stats.totalStock],
          ["Inventory Value", formatPrice(stats.inventoryValue)],
          ["Out of Stock", stats.outOfStock]
        ].map(([label, value]) => (
          <div className="admin-stat-card" key={label}>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      {message && <p className="admin-message">{message}</p>}

      {showCustomers ? (
        <AdminCustomers
          data={customerData}
          token={token}
          onRefresh={setCustomerData}
          onUnauthorized={logoutAdmin}
        />
      ) : showOrders ? (
        <section className="admin-table-panel">
          <h2>Customer Orders ({orders.length})</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.orderId}>
                    <td>{order.orderId}</td>
                    <td>{order.customer?.name}</td>
                    <td>{formatPrice(order.total)}</td>
                    <td>{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <>
          <section className="admin-form-panel">
            <h2>{editing ? "Edit Product" : "Add Product"}</h2>

            <form onSubmit={save}>
              <div className="form-grid">
                {[
                  ["name", "Product Name"],
                  ["brand", "Brand"],
                  ["price", "Selling Price", "number"],
                  ["originalPrice", "Original Price", "number"],
                  ["storage", "Storage"],
                  ["ram", "RAM"],
                  ["color", "Color"],
                  ["batteryHealth", "Battery Health", "number"],
                  ["stock", "Stock", "number"],
                  ["warranty", "Warranty"],
                  ["image", "Image Path"]
                ].map(([name, label, type]) => (
                  <label key={name}>
                    {label}
                    <input
                      name={name}
                      type={type || "text"}
                      value={form[name] ?? ""}
                      onChange={change}
                      required={name !== "image"}
                    />
                  </label>
                ))}

                <label>
                  Condition
                  <select name="condition"
                    value={form.condition} onChange={change}>
                    <option>Excellent</option>
                    <option>Good</option>
                    <option>Fair</option>
                  </select>
                </label>

                <label className="form-full">
                  Description
                  <textarea name="description"
                    value={form.description}
                    onChange={change} required />
                </label>
              </div>

              <div className="admin-form-actions">
                <button className="btn btn-primary" disabled={busy}>
                  {busy ? "Saving..." : "Save Product"}
                </button>

                <button type="button" className="btn btn-outline"
                  onClick={() => {
                    setEditing(null);
                    setForm(emptyProduct);
                  }}>
                  Clear
                </button>
              </div>
            </form>
          </section>

          <section className="admin-table-panel">
            <h2>Inventory ({products.length})</h2>

            <input className="admin-search"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)} />

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(product => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.brand}</td>
                      <td>{formatPrice(product.price)}</td>
                      <td>{product.stock}</td>
                      <td>
                        <div className="table-actions">
                          <button className="edit-btn"
                            onClick={() => edit(product)}>Edit</button>
                          <button className="remove-btn"
                            onClick={() => remove(product.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

