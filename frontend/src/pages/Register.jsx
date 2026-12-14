import { useContext, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Smartphone } from "lucide-react";
import { CustomerAuthContext } from "../context/customerAuth";

export default function Register() {
  const { register } = useContext(CustomerAuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const destination = location.state?.from === "/checkout"
    ? "/checkout"
    : "/account";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function change(event) {
    setForm(previous => ({
      ...previous,
      [event.target.name]: event.target.value
    }));
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      setError("Password is too long");
      return;
    }

    setBusy(true);

    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password
      });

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

        <h1>Create Account</h1>
        <p className="customer-muted">Join RePhone today</p>

        <p className="demo-notice">
          Demo website. Use fictional account details only.
        </p>

        {error && <p className="admin-error" role="alert">{error}</p>}

        <label>
          Full Name
          <input name="name" value={form.name}
            onChange={change} minLength={2}
            maxLength={100} autoComplete="name" required />
        </label>

        <label>
          Email Address
          <input name="email" type="email"
            value={form.email} onChange={change}
            autoComplete="email" required />
        </label>

        <label>
          Mobile Number
          <input name="phone" type="tel"
            pattern="[0-9]{10}" maxLength={10}
            value={form.phone} onChange={change}
            autoComplete="tel" required />
        </label>

        <label>
          Password
          <input name="password" type="password"
            minLength={12} maxLength={72}
            value={form.password} onChange={change}
            autoComplete="new-password"
            placeholder="Minimum 12 characters" required />
        </label>

        <label>
          Confirm Password
          <input name="confirmPassword" type="password"
            value={form.confirmPassword} onChange={change}
            autoComplete="new-password" required />
        </label>

        <button className="btn btn-primary full-width" disabled={busy}>
          {busy ? "Creating Account..." : "Create Account"}
        </button>

        <p className="customer-auth-link">
          Already registered?{" "}
          <Link to="/login" state={{ from: destination }}>Sign In</Link>
        </p>
      </form>
    </main>
  );
}
