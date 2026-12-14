
import { BatteryCharging, Smartphone, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { formatPrice, getDiscount } from "../data/products";

export default function ProductCard({ product, onAddToCart }) {
  const discount = getDiscount(product.price, product.originalPrice);

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image">
        <span className="discount-badge">{discount}% OFF</span>

        <img
          key={product.id} src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />

        <div className="phone-placeholder">
          <Smartphone size={95} strokeWidth={1} />
          <span>{product.brand}</span>
        </div>
      </Link>

      <div className="product-content">
        <span className={`condition ${product.condition.toLowerCase()}`}>
          {product.condition}
        </span>

        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <p className="product-specs">
          {product.storage} | {product.ram} RAM
        </p>

        <div className="battery">
          <BatteryCharging size={17} />
          {product.batteryHealth}% Battery Health
        </div>

        <div className="price-row">
          <strong>{formatPrice(product.price)}</strong>
          <del>{formatPrice(product.originalPrice)}</del>
        </div>

        <p className="stock-text">
          {product.stock > 0
            ? `${product.stock} units available`
            : "Out of stock"}
        </p>

        <button
          className="btn btn-primary add-cart"
          disabled={product.stock === 0}
          onClick={() => onAddToCart?.(product)}
        >
          <ShoppingCart size={18} />
          Add to Cart
        </button>
      </div>
    </article>
  );
}


