import ProductGallery from "../components/ProductGallery";

import { useState, useContext } from "react";
import { InventoryContext } from "../context/inventory";
import { Link, useParams, useNavigate } from "react-router-dom";

import {
  Smartphone,
  BatteryCharging,
  ShieldCheck,
  ShoppingCart,
  ArrowLeft,
  Truck,
  CheckCircle,
  Cpu,
  HardDrive
} from "lucide-react";

import {
  formatPrice,
  getDiscount
} from "../data/products";

export default function ProductDetails({ onAddToCart }) {
  const { products } = useContext(InventoryContext);
  const { id } = useParams();
  const navigate = useNavigate();

  const [added, setAdded] = useState(false);

  const product = products.find((item) => item.id === id);

  if (!product) {
    return (
      <div className="container empty-state">
        <Smartphone size={55} />
        <h1>Product Not Found</h1>
        <Link to="/products" className="btn btn-primary">
          Browse Smartphones
        </Link>
      </div>
    );
  }

  const discount = getDiscount(
    product.price,
    product.originalPrice
  );

  const specifications = [
    ["Brand", product.brand],
    ["Model", product.name],
    ["Storage", product.storage],
    ["RAM", product.ram],
    ["Colour", product.color],
    ["Condition", product.condition],
    ["Battery Health", `${product.batteryHealth}%`],
    ["Demo Warranty", product.warranty],
    ["Available Stock", product.stock]
  ];

  function handleAddToCart() {
    onAddToCart(product);
    setAdded(true);
  }

  return (
    <main className="container section">
      <Link to="/products" className="back-link">
        <ArrowLeft size={18} /> Back to Smartphones
      </Link>

      <div className="details-layout">
        <ProductGallery
          key={product.id}
          product={product}
          discount={discount}
        />

        <div className="details-content">
          <span className="eyebrow">{product.brand}</span>

          <h1>{product.name}</h1>

          <span className={`condition ${product.condition.toLowerCase()}`}>
            {product.condition} Condition
          </span>

          <p className="details-description">
            {product.description}
          </p>

          <div className="details-price">
            <strong>{formatPrice(product.price)}</strong>
            <del>{formatPrice(product.originalPrice)}</del>
          </div>

          <p className="savings">
            You save {formatPrice(product.originalPrice - product.price)}
          </p>

          <div className="spec-highlights">
            <div>
              <BatteryCharging />
              <strong>{product.batteryHealth}%</strong>
              <span>Battery Health</span>
            </div>

            <div>
              <HardDrive />
              <strong>{product.storage}</strong>
              <span>Storage</span>
            </div>

            <div>
              <Cpu />
              <strong>{product.ram}</strong>
              <span>RAM</span>
            </div>

            <div>
              <ShieldCheck />
              <strong>{product.warranty}</strong>
              <span>Demo Warranty</span>
            </div>
          </div>

          <p className="availability">
            <CheckCircle size={18} />
            {product.stock > 0
              ? `${product.stock} units available`
              : "Out of stock"}
          </p>

          <div className="details-actions">
            <button
              className="btn btn-primary"
              disabled={product.stock === 0}
              onClick={handleAddToCart}
            >
              <ShoppingCart size={20} />
              {added ? "Add Another" : "Add to Cart"}
            </button>

            <button
              className="btn btn-outline"
              disabled={product.stock === 0}
              onClick={() => {
                onAddToCart(product);
                navigate("/cart");
              }}
            >
              Buy Now
            </button>
          </div>

          <div className="delivery-note">
            <Truck size={20} />
            Free delivery - demonstration only
          </div>
        </div>
      </div>

      <section className="specification-section">
        <h2>Product Specifications</h2>

        <table className="spec-table">
          <tbody>
            {specifications.map(([label, value]) => (
              <tr key={label}>
                <th>{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}


