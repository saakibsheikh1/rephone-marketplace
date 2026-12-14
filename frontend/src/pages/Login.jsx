import { useContext, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Smartphone, Eye, EyeOff } from "lucide-react";
import { CustomerAuthContext } from "../context/customerAuth";

export default function Login() {
  const { login } = useContext(CustomerAuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const destination = location.state?.from === "/checkout"
    ? "/checkout"
    : "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await login({ email, password });
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container customer-auth-page">
      <form className="customer-auth-card" onSubmit={submit}>
        <div className="customer-auth-logo">
          <Smartphone size={34} />
          <strong>RePhone</strong>
        </div>

        <h1>Welcome Back</h1>
        <p className="customer-muted">
          Sign in to your RePhone account
        </p>

        <p className="demo-notice">
          Demo website. Use fictional account details only.
        </p>

        {error && <p className="admin-error" role="alert">{error}</p>}

        <label>
          Email Address
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />
        </label>

        <label>
          Password
          <div className="customer-password">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <button type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </label>

        <button className="btn btn-primary full-width" disabled={busy}>
          {busy ? "Signing in..." : "Sign In"}
        </button>

        <p className="customer-auth-link">
          New to RePhone?{" "}
          <Link to="/register" state={{ from: destination }}>
            Create Account
          </Link>
        </p>

        <Link className="customer-muted" to="/products">
          Continue Shopping
        </Link>
      </form>
    </main>
  );
}
