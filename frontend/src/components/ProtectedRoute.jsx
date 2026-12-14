import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { CustomerAuthContext } from "../context/customerAuth";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useContext(CustomerAuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <main className="container empty-state">
        <h2>Checking your session...</h2>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  return children;
}
