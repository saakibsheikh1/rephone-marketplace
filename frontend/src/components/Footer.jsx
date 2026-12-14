
import { Smartphone } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo">
            <Smartphone size={28} />
            Re<span className="accent">Phone</span>
          </Link>
          <p>
            Making premium smartphones more affordable
            and sustainable.
          </p>
        </div>

        <div>
          <h3>Shop</h3>
          <Link to="/products">All Smartphones</Link>
          <Link to="/products?brand=Apple">Apple</Link>
          <Link to="/products?brand=Samsung">Samsung</Link>
          <Link to="/products?brand=OnePlus">OnePlus</Link>
        </div>

        <div>
          <h3>Customer Support</h3>
          <p>Warranty Information</p>
          <p>Returns and Refunds</p>
          <p>Contact Support</p>
        </div>

        <div>
          <h3>RePhone Marketplace</h3>
          <p>A cloud-powered e-commerce demonstration.</p>
          <p>Made in India</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} RePhone.
        Demonstration project. No real transactions.
      </div>
    </footer>
  );
}
