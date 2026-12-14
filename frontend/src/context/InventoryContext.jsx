import { useState, useEffect, useContext, useCallback } from "react";
import { InventoryContext } from "./inventory";
import { AuthContext } from "./auth";
import api from "../services/api";

function productPayload(product) {
  return {
    name: product.name,
    brand: product.brand,
    price: Number(product.price),
    originalPrice: Number(product.originalPrice),
    storage: product.storage,
    ram: product.ram,
    color: product.color,
    condition: product.condition,
    batteryHealth: Number(product.batteryHealth),
    stock: Number(product.stock),
    warranty: product.warranty,
    image: product.image || "",
    description: product.description
  };
}

export default function InventoryProvider({ children }) {
  const { token } = useContext(AuthContext);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshProducts = useCallback(async () => {
    try {
      const result = await api.getProducts();
      setProducts(result.products);
      setError("");
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshProducts().catch(() => {});
    }, 0);

    return () => clearTimeout(timer);
  }, [refreshProducts]);

  async function addProduct(product) {
    const result = await api.createProduct(
      productPayload(product),
      token
    );

    await refreshProducts();
    return result.product;
  }

  async function updateProduct(id, product) {
    const result = await api.updateProduct(
      id,
      productPayload(product),
      token
    );

    await refreshProducts();
    return result.product;
  }

  async function deleteProduct(id) {
    await api.deleteProduct(id, token);
    await refreshProducts();
  }

  async function resetInventory() {
    throw new Error("Database reset is disabled");
  }

  const stats = {
    totalProducts: products.length,
    totalStock: products.reduce((sum, p) => sum + p.stock, 0),
    inventoryValue: products.reduce(
      (sum, p) => sum + p.price * p.stock, 0
    ),
    outOfStock: products.filter(p => p.stock === 0).length,
    lowStock: products.filter(p => p.stock > 0 && p.stock <= 2).length
  };

  return (
    <InventoryContext.Provider value={{
      products,
      loading,
      error,
      stats,
      ...stats,
      addProduct,
      updateProduct,
      deleteProduct,
      resetInventory,
      refreshProducts
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

