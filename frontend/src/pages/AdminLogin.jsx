import { useContext, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AuthContext } from "../context/auth";

export default function AdminLogin() {
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("admin@rephone.local");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container admin-login-page">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <ShieldCheck size={44} color="#059669" />

        <h1>Admin Portal</h1>
        <p>Sign in to manage RePhone inventory.</p>

        {error && <p className="admin-error">{error}</p>}

        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="username"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <button
          className="btn btn-primary full-width"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}
