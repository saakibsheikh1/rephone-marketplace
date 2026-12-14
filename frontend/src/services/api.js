const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:3000/api"
).replace(/\/$/, "");

async function request(path, options = {}) {
  const { token, ...config } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...config,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...config.headers
    }
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  getProducts: () => request("/products"),

  getProduct: id =>
    request(`/products/${encodeURIComponent(id)}`),

  login: credentials =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    }),

  getProfile: token =>
    request("/auth/me", { token }),

  customerRegister: details =>
    request("/customer/auth/register", {
      method: "POST",
      body: JSON.stringify(details)
    }),

  customerLogin: credentials =>
    request("/customer/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    }),

  getCustomerProfile: token =>
    request("/customer/auth/me", { token }),

  getCustomerOrders: token =>
    request("/orders/my-orders", { token }),

  createProduct: (product, token) =>
    request("/products", {
      method: "POST",
      token,
      body: JSON.stringify(product)
    }),

  updateProduct: (id, product, token) =>
    request(`/products/${encodeURIComponent(id)}`, {
      method: "PUT",
      token,
      body: JSON.stringify(product)
    }),

  deleteProduct: (id, token) =>
    request(`/products/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token
    }),

  createOrder: (order, token) =>
    request("/orders", {
      method: "POST",
      token,
      body: JSON.stringify(order)
    }),

  getCustomers: token =>
    request("/admin/customers", { token }),

  getOrders: token =>
    request("/orders", { token })
};

export default api;

