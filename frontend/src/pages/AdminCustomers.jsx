import { useState } from "react";
import { formatPrice } from "../data/products";
import api from "../services/api";
import "../styles/admin-customers.css";

function formatDate(value) {
  if (!value) return "Not recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function csvCell(value) {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return '"' + text.replace(/"/g, '""') + '"';
}

export default function AdminCustomers({
  data,
  token,
  onRefresh,
  onUnauthorized
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const customers = data?.customers || [];
  const stats = data?.stats || {};

  const filtered = customers.filter(customer => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      `${customer.name} ${customer.email} ${customer.phone || ""}`
        .toLowerCase()
        .includes(query);

    const matchesFilter =
      filter === "all" ||
      (filter === "purchased" && customer.totalOrders > 0) ||
      (filter === "new" && customer.totalOrders === 0);

    return matchesSearch && matchesFilter;
  });

  const selectedCustomer = customers.find(
    customer => customer.email === selected
  );

  async function refresh() {
    setBusy(true);
    setError("");

    try {
      const result = await api.getCustomers(token);
      onRefresh(result);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onUnauthorized();
        return;
      }

      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function exportCustomers() {
    if (!window.confirm(
      "Export customer contact details? Use this file only for authorized business purposes."
    )) return;

    const rows = [
      [
        "Name",
        "Email",
        "Phone",
        "Registered At",
        "Last Login",
        "Total Orders",
        "Confirmed Order Value INR"
      ],
      ...filtered.map(customer => [
        customer.name,
        customer.email,
        customer.phone,
        customer.createdAt,
        customer.lastLoginAt,
        customer.totalOrders,
        customer.totalOrderValue
      ])
    ];

    const csv = rows.map(
      row => row.map(csvCell).join(",")
    ).join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      `rephone-customers-${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="customer-management">
      <div className="cm-heading">
        <div>
          <h2>Customer Management</h2>
          <p>Manage registered RePhone customers</p>
        </div>

        <div className="cm-actions">
          <button
            className="btn btn-outline"
            onClick={refresh}
            disabled={busy}
          >
            {busy ? "Refreshing..." : "Refresh"}
          </button>

          <button
            className="btn btn-primary"
            onClick={exportCustomers}
            disabled={!filtered.length}
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="cm-stats">
        {[
          ["Registered Customers", stats.totalCustomers || 0],
          ["Purchasing Customers", stats.purchasingCustomers || 0],
          ["Non-Purchasing Customers", stats.nonPurchasingCustomers || 0],
          ["Confirmed Order Value", formatPrice(stats.totalOrderValue || 0)]
        ].map(([label, value]) => (
          <div className="cm-stat" key={label}>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      {error && <p className="cm-error">{error}</p>}

      <div className="cm-toolbar">
        <input
          type="search"
          placeholder="Search name, email or phone..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={event => setFilter(event.target.value)}
        >
          <option value="all">All Customers</option>
          <option value="purchased">Purchasing Customers</option>
          <option value="new">No Orders Yet</option>
        </select>
      </div>

      <div className="cm-table-panel">
        <h3>Registered Customers ({filtered.length})</h3>

        <div className="admin-table-wrapper">
          <table className="admin-table cm-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Registered</th>
                <th>Last Login</th>
                <th>Orders</th>
                <th>Order Value</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(customer => (
                <tr key={customer.email}>
                  <td>
                    <div className="cm-person">
                      <div className="cm-avatar">
                        {(customer.name || "C").charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{customer.name}</strong>
                        <small>{customer.email}</small>
                      </div>
                    </div>
                  </td>

                  <td>{customer.phone || "Not provided"}</td>
                  <td>{formatDate(customer.createdAt)}</td>
                  <td>{formatDate(customer.lastLoginAt)}</td>
                  <td>{customer.totalOrders}</td>
                  <td>{formatPrice(customer.totalOrderValue)}</td>

                  <td>
                    <button
                      className="cm-view-btn"
                      onClick={() => setSelected(customer.email)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td colSpan={7} className="cm-empty">
                    No matching customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer && (
        <section className="cm-detail">
          <div className="cm-heading">
            <div>
              <h2>{selectedCustomer.name}</h2>
              <p>Customer Profile and Order History</p>
            </div>

            <button
              className="btn btn-outline"
              onClick={() => setSelected(null)}
            >
              Close Details
            </button>
          </div>

          <div className="cm-profile">
            {[
              ["Full Name", selectedCustomer.name],
              ["Email", selectedCustomer.email],
              ["Mobile", selectedCustomer.phone || "Not provided"],
              ["Registered", formatDate(selectedCustomer.createdAt)],
              ["Last Login", formatDate(selectedCustomer.lastLoginAt)],
              ["Total Orders", selectedCustomer.totalOrders],
              ["Confirmed Order Value", formatPrice(selectedCustomer.totalOrderValue)]
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>

          <h3>Order History</h3>

          {!selectedCustomer.orders?.length && (
            <p className="cm-empty">
              This customer has not placed any orders.
            </p>
          )}

          {(selectedCustomer.orders || []).map(order => (
            <div className="cm-order" key={order.orderId}>
              <div className="cm-order-header">
                <div>
                  <strong>{order.orderId}</strong>
                  <small>{formatDate(order.createdAt)}</small>
                </div>

                <span className="cm-status">
                  {order.status}
                </span>
              </div>

              {(order.items || []).map((item, index) => (
                <div className="cm-order-item" key={index}>
                  <span>{item.name} x {item.quantity}</span>
                  <strong>{formatPrice(item.subtotal)}</strong>
                </div>
              ))}

              <div className="cm-order-total">
                <span>{order.paymentMethod}</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
          ))}
        </section>
      )}
    </section>
  );
}
