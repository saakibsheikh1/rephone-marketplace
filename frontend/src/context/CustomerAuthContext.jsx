import { useState, useEffect } from "react";
import { CustomerAuthContext } from "./customerAuth";
import api from "../services/api";

const STORAGE_KEY = "rephone_customer_token";

export default function CustomerAuthProvider({ children }) {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(STORAGE_KEY) || ""
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    let active = true;

    if (token) {
      api.getCustomerProfile(token)
        .then(result => {
          if (active) {
            setUser(result.user);
            setLoading(false);
          }
        })
        .catch(() => {
          if (active) {
            sessionStorage.removeItem(STORAGE_KEY);
            setToken("");
            setUser(null);
            setLoading(false);
          }
        });
    }

    return () => {
      active = false;
    };
  }, [token]);

  function saveSession(result) {
    sessionStorage.setItem(STORAGE_KEY, result.token);
    setToken(result.token);
    setUser(result.user);
    setLoading(false);
  }

  async function login(credentials) {
    const result = await api.customerLogin(credentials);
    saveSession(result);
    return result;
  }

  async function register(details) {
    const result = await api.customerRegister(details);
    saveSession(result);
    return result;
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    setToken("");
    setUser(null);
    setLoading(false);
  }

  return (
    <CustomerAuthContext.Provider value={{
      token,
      user,
      loading,
      login,
      register,
      logout,
      isAuthenticated: Boolean(token && user)
    }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}
