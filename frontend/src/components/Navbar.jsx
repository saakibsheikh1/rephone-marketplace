import { useContext } from "react";
import { Smartphone, ShoppingCart, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { CustomerAuthContext } from "../context/customerAuth";

export default function Navbar({ cartCount = 0 }) {
  const { isAuthenticated } = useContext(CustomerAuthContext);

  return (
    <header className="navbar">
      <div className="container nav-container">
        <Link to="/" className="logo">
          <Smartphone size={30} />
          <span>Re<span className="accent">Phone</span></span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/products">Shop Phones</Link>
          <Link to="/products?brand=Apple">iPhones</Link>
          <Link to="/products?brand=Samsung">Samsung</Link>
        </nav>

        <div className="nav-actions">
          <Link
            to={isAuthenticated ? "/account" : "/login"}
            className="customer-nav-link"
            aria-label={isAuthenticated ? "My Account" : "Customer Login"}
          >
            <UserRound size={22} />
            <span>{isAuthenticated ? "My Account" : "Login"}</span>
          </Link>

          <Link to="/cart" className="cart-icon" aria-label="Cart">
            <ShoppingCart size={24} />
            <span className="cart-count">{cartCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
