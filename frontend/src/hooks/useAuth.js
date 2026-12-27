import { useEffect, useState } from "react";
import { apiError } from "../lib/format";
import apiClient, { clearTokens, getTokens, saveTokens } from "../services/api-client";

const attempt = async (action) => {
  try {
    await action();
    return { success: true };
  } catch (error) {
    return { success: false, message: apiError(error) };
  }
};

const useAuth = () => {
  const [user, setUser] = useState(null);
  // False only while a saved login is being checked, so pages do not redirect too early.
  const [ready, setReady] = useState(() => !getTokens());

  const loadUser = async () => {
    const { data } = await apiClient.get("/auth/users/me/");
    setUser(data);
  };

  const logoutUser = () => {
    clearTokens();
    setUser(null);
  };

  useEffect(() => {
    if (getTokens()) {
      apiClient
        .get("/auth/users/me/")
        .then(({ data }) => setUser(data))
        .catch(() => {})
        .finally(() => setReady(true));
    }
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const loginUser = (credentials) =>
    attempt(async () => {
      clearTokens();
      const { data } = await apiClient.post("/auth/jwt/create/", credentials);
      saveTokens(data);
      await loadUser();
    });

  const registerUser = (details) => attempt(() => apiClient.post("/auth/users/", details));

  const updateUserProfile = (details) =>
    attempt(async () => {
      const { data } = await apiClient.patch("/auth/users/me/", details);
      setUser(data);
    });

  const changePassword = (passwords) =>
    attempt(() => apiClient.post("/auth/users/set_password/", passwords));

  return { user, ready, loginUser, registerUser, logoutUser, updateUserProfile, changePassword };
};

export default useAuth;
