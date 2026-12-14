
import {
  ShieldCheck,
  Truck,
  BadgeCheck,
  RefreshCw,
  ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import { useContext } from "react";
import { InventoryContext } from "../context/inventory";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Quality Checked",
    description: "32-point inspection plan"
  },
  {
    icon: BadgeCheck,
    title: "6-Month Warranty",
    description: "Demo warranty coverage"
  },
  {
    icon: Truck,
    title: "Free Delivery",
    description: "Simulated nationwide delivery"
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    description: "7-day demo return policy"
  }
];

export default function Home({ onAddToCart }) {
  const { products } = useContext(InventoryContext);
  const featuredProducts = products.slice(0, 8);

  return (
    <main>
      <Hero />

      <section className="benefits" id="why-rephone">
        <div className="container benefits-grid">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div className="benefit" key={title}>
              <Icon size={32} />
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FIND YOUR FAVOURITE</span>
            <h2>Shop by Brand</h2>
          </div>
        </div>

        <div className="brand-grid">
          {["Apple", "Samsung", "OnePlus", "Google", "Nothing", "Xiaomi"]
            .map((brand) => (
              <Link
                key={brand}
                className="brand-card"
                to={`/products?brand=${brand}`}
              >
                {brand}
              </Link>
            ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">BEST DEALS</span>
            <h2>Featured Smartphones</h2>
            <p>Premium devices at smarter prices.</p>
          </div>

          <Link to="/products" className="view-all">
            View All <ArrowRight size={18} />
          </Link>
        </div>

        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="promo-banner">
          <h2>Upgrade your phone. Not your budget.</h2>
          <p>Explore our complete refurbished smartphone collection.</p>
          <Link to="/products" className="btn btn-white">
            Explore Collection <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}

