
import { ArrowRight, Smartphone, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-container">
        <div className="hero-content">
          <span className="hero-label">
            PREMIUM REFURBISHED SMARTPHONES
          </span>

          <h1>
            Smart phones.<br />
            <span>Smarter prices.</span>
          </h1>

          <p>
            Discover premium refurbished smartphones at affordable
            prices. Quality checked, reliable and ready for a second life.
          </p>

          <div className="hero-buttons">
            <Link to="/products" className="btn btn-primary">
              Shop Smartphones <ArrowRight size={19} />
            </Link>

            <a href="#why-rephone" className="btn btn-outline">
              Why RePhone?
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>20+</strong>
              <span>Phone Models</span>
            </div>
            <div>
              <strong>6 Months</strong>
              <span>Demo Warranty</span>
            </div>
            <div>
              <strong>32 Points</strong>
              <span>Quality Check Plan</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="phone-display">
            <div className="display-phone phone-back">
              <div className="camera-module">
                <i></i><i></i><i></i>
              </div>
              <Smartphone size={35} />
            </div>

            <div className="display-phone phone-front">
              <div className="phone-notch"></div>
              <div className="phone-screen">
                <Smartphone size={55} />
                <h2>RePhone</h2>
                <p>Upgrade smarter.</p>
              </div>
            </div>
          </div>

          <div className="floating-label">
            <ShieldCheck size={24} />
            <div>
              <strong>Quality First</strong>
              <small>Premium refurbished phones</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
