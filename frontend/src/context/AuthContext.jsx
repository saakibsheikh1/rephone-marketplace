import { useState } from "react";
import { AuthContext } from "./auth";
import api from "../services/api";

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("rephone-token") || ""
  );

  async function login(email, password) {
    const result = await api.login({ email, password });

    sessionStorage.setItem("rephone-token", result.token);
    setToken(result.token);

    return result.user;
  }

  function logout() {
    sessionStorage.removeItem("rephone-token");
    setToken("");
  }

  return (
    <AuthContext.Provider value={{
      token,
      isAuthenticated: Boolean(token),
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}
