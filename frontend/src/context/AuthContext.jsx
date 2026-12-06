import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import AuthContext from "./authContext.js";
import { getApiErrorMessage } from "../services/api.js";
import {
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from "../services/authService.js";

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState("checking");
  const [sessionError, setSessionError] = useState("");

  const acceptSession = useCallback((response) => {
    setAdmin(response.admin);
    setStatus("authenticated");
    setSessionError("");
    return response.admin;
  }, []);

  const rejectSession = useCallback((error) => {
    setAdmin(null);

    if (error?.response?.status === 401) {
      setStatus("unauthenticated");
      setSessionError("");
      return null;
    }

    setStatus("unavailable");
    setSessionError(
      getApiErrorMessage(error, "Could not check the admin session.")
    );
    return null;
  }, []);

  const checkSession = useCallback(async () => {
    setStatus("checking");
    setSessionError("");

    try {
      return acceptSession(await getCurrentAdmin());
    } catch (error) {
      return rejectSession(error);
    }
  }, [acceptSession, rejectSession]);

  const login = useCallback(async (email, password) => {
    const response = await loginAdmin(email, password);
    setAdmin(response.admin);
    setSessionError("");
    setStatus("authenticated");
    return response.admin;
  }, []);

  const logout = useCallback(async () => {
    await logoutAdmin();
    setAdmin(null);
    setSessionError("");
    setStatus("unauthenticated");
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentAdmin()
      .then((response) => {
        if (active) {
          acceptSession(response);
        }
      })
      .catch((error) => {
        if (active) {
          rejectSession(error);
        }
      });

    return () => {
      active = false;
    };
  }, [acceptSession, rejectSession]);

  const value = useMemo(
    () => ({
      admin,
      status,
      sessionError,
      login,
      logout,
      checkSession,
    }),
    [admin, status, sessionError, login, logout, checkSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
