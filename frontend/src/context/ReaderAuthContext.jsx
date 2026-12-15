import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import ReaderAuthContext from "./readerAuthContext.js";
import { getApiErrorMessage } from "../services/api.js";
import {
  getCurrentReader,
  loginReader,
  logoutReader,
} from "../services/userService.js";

export function ReaderAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("checking");
  const [sessionError, setSessionError] = useState("");

  const acceptSession = useCallback((response) => {
    setUser(response.user);
    setStatus("authenticated");
    setSessionError("");
    return response.user;
  }, []);

  const rejectSession = useCallback((error) => {
    setUser(null);

    if (error?.response?.status === 401) {
      setStatus("unauthenticated");
      setSessionError("");
      return null;
    }

    setStatus("unavailable");
    setSessionError(
      getApiErrorMessage(error, "Could not check your session.")
    );
    return null;
  }, []);

  const checkSession = useCallback(async () => {
    setStatus("checking");
    setSessionError("");

    try {
      return acceptSession(await getCurrentReader());
    } catch (error) {
      return rejectSession(error);
    }
  }, [acceptSession, rejectSession]);

  const login = useCallback(async (email, password) => {
    const response = await loginReader(email, password);
    setUser(response.user);
    setSessionError("");
    setStatus("authenticated");
    return response.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutReader();
    setUser(null);
    setSessionError("");
    setStatus("unauthenticated");
  }, []);

  useEffect(() => {
    let active = true;

    getCurrentReader()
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
      user,
      status,
      sessionError,
      login,
      logout,
      checkSession,
    }),
    [user, status, sessionError, login, logout, checkSession]
  );

  return <ReaderAuthContext.Provider value={value}>{children}</ReaderAuthContext.Provider>;
}
