import { useEffect, useState, useCallback } from "react";
import apiClient from "../services/api-client";

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const getToken = () => {
    const token = localStorage.getItem("authTokens");
    console.log("🔍 getToken called, retrieved token:", token);
    return token ? JSON.parse(token) : null;
  };

  const [authTokens, setAuthTokens] = useState(getToken());

  const handleAPIError = (
    error,
    defaultMessage = "Something Went Wrong! Try Again"
  ) => {
    console.log("⚠️ handleAPIError called");
    console.log("❌ Full error object:", error);

    if (error.response && error.response.data) {
      const errorMessage = Object.values(error.response.data).flat().join("\n");
      console.log("❌ Error message from response:", errorMessage);
      setErrorMsg(errorMessage);
      return { success: false, message: errorMessage };
    }
    console.log("❌ Using default error message:", defaultMessage);
    setErrorMsg(defaultMessage);
    return {
      success: false,
      message: defaultMessage,
    };
  };

  // Fetch user Profile - memoized to prevent infinite loops
  const fetchUserProfile = useCallback(async (token = null) => {
    console.log("🚀 fetchUserProfile called with token:", token);
    try {
      const accessToken = token || authTokens?.access;
      console.log("🔑 Using accessToken:", accessToken);
      const response = await apiClient.get("/auth/users/me", {
        headers: { Authorization: `JWT ${accessToken}` },
      });
      console.log("✅ User profile fetched successfully:", response.data);
      setUser(response.data);
    } catch (error) {
      console.log("❌ Error Fetching user", error);
      console.log("❌ Error Response:", error.response);
    }
  }, [authTokens]);

  useEffect(() => {
    console.log("📌 useEffect triggered, authTokens:", authTokens);
    if (authTokens) {
      console.log("✅ authTokens exists, calling fetchUserProfile");
      fetchUserProfile();
    } else {
      console.log("❌ authTokens is null/undefined");
    }
  }, [authTokens, fetchUserProfile]);

  // Update User Profile
  const updateUserProfile = async (data) => {
    console.log("📝 updateUserProfile called with data:", data);
    setErrorMsg("");
    try {
      console.log("📤 Sending update request with token:", authTokens?.access);
      await apiClient.put("/auth/users/me/", data, {
        headers: {
          Authorization: `JWT ${authTokens?.access}`,
        },
      });
      console.log("✅ Profile updated successfully");
    } catch (error) {
      console.log("❌ Update error:", error);
      return handleAPIError(error);
    }
  };

  // Password Change
  const changePassword = async (data) => {
    console.log("🔒 changePassword called");
    setErrorMsg("");
    try {
      console.log("📤 Sending password change request...");
      await apiClient.post("/auth/users/set_password/", data, {
        headers: {
          Authorization: `JWT ${authTokens?.access}`,
        },
      });
      console.log("✅ Password changed successfully");
    } catch (error) {
      console.log("❌ Password change error:", error);
      return handleAPIError(error);
    }
  };

  // Login User
  const loginUser = async (userData) => {
    console.log("🔐 loginUser called with userData:", userData);
    setErrorMsg("");
    try {
      console.log("📤 Sending login request...");
      const response = await apiClient.post("/auth/jwt/create/", userData);
      console.log("📥 Login response received:", response.data);
      
      console.log("💾 Setting authTokens to state...");
      setAuthTokens(response.data);
      
      console.log("💾 Saving authTokens to localStorage...");
      localStorage.setItem("authTokens", JSON.stringify(response.data));
      
      // Immediately fetch user profile with fresh token
      console.log("👤 Immediately fetching user profile...");
      await fetchUserProfile(response.data.access);
      console.log("✅ Login complete!");
    } catch (error) {
      console.log("❌ Login error:", error);
      console.log("❌ Error response data:", error.response?.data);
      setErrorMsg(error.response?.data?.detail);
    }
  };

  // Register User
  const registerUser = async (userData) => {
    console.log("📋 registerUser called");
    setErrorMsg("");
    try {
      console.log("📤 Sending registration request...");
      await apiClient.post("/auth/users/", userData);
      console.log("✅ Registration successful");
      return {
        success: true,
        message:
          "Registration successfull. Check your email to activate your account.",
      };
    } catch (error) {
      console.log("❌ Registration error:", error);
      return handleAPIError(error, "Registration Failed! Try Again");
    }
  };

  // Logout User
  const logoutUser = () => {
    console.log("🚪 logoutUser called");
    console.log("🧹 Clearing authTokens, user, and localStorage");
    setAuthTokens(null);
    setUser(null);
    localStorage.removeItem("authTokens");
    console.log("✅ Logout complete");
  };

  return {
    user,
    authTokens,
    errorMsg,
    loginUser,
    registerUser,
    logoutUser,
    updateUserProfile,
    changePassword,
  };
};

export default useAuth;