// import { useEffect, useState } from "react";
// import apiClient from "../services/api-client";

// const useAuth = () => {
//   const [user, setUser] = useState(null);
//   const [errorMsg, setErrorMsg] = useState("");

//   const getToken = () => {
//     const token = localStorage.getItem("authTokens");
//     return token ? JSON.parse(token) : null;
//   };

//   const [authTokens, setAuthTokens] = useState(getToken());

//   //login
//   // const loginUser = async(email,password)=>{
//   //    const response = await apiClient.post("/auth/jwt/create/",{
//   //         email,
//   //         password,
//   //     });
//   //     console.log(response.data)
//   // }

//   useEffect(() => {
//     if (authTokens) fetchUserProfile();
//   }, [authTokens]);

//   //Fetch user profile

//   const fetchUserProfile = async () => {
//     try {
//       const response = await apiClient.get("/auth/users/me", {
//         headers: { Authorization: `JWT ${authTokens?.access}` },
//       });
//       setUser(response.data);
//     } catch (error) {
//       console.log("Error fetching user", error);
//     }
//   };

//   const loginUser = async (userData) => {
//     setErrorMsg("");
//     try {
//       const response = await apiClient.post("/auth/jwt/create/", userData);
//       setAuthTokens(response.data);
//       localStorage.setItem("authTokens", JSON.stringify(response.data));

//       //After login set user
//       await fetchUserProfile();
//     } catch (error) {
//       setErrorMsg(error.response.data?.detail);
//     }
//   };

//   // Register User
//   const registerUser = async (userData) => {
//     setErrorMsg("");
//     try {
//       await apiClient.post("/auth/users/", userData);
//       return {
//         success: true,
//         message:
//           "Registration successfull. Check your email to activate your account.",
//       };
//     } catch (error) {
//       if (error.response && error.response.data) {
//         const errorMessage = Object.values(error.response.data)
//           .flat()
//           .join("\n");
//         setErrorMsg(errorMessage);
//         return { success: false, message: errorMessage };
//       }
//       setErrorMsg("Registratation failed. Please try again");
//       return {
//         success: false,
//         message: "Registratation failed. Please try again",
//       };
//     }
//   };

//   // Logout User
//   const logoutUser = () => {
//     setAuthTokens(null);
//     setUser(null);
//     localStorage.removeItem("authTokens");
//   };


//   return { user, errorMsg, loginUser, logoutUser };
// };

// export default useAuth;

import { useEffect, useState } from "react";
import apiClient from "../services/api-client";

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const getToken = () => {
    const token = localStorage.getItem("authTokens");
    return token ? JSON.parse(token) : null;
  };

  const [authTokens, setAuthTokens] = useState(getToken());

  // Fetch User Profile
  const fetchUserProfile = async () => {
    try {
      const response = await apiClient.get("/auth/users/me/", {
        headers: {
          Authorization: `JWT ${authTokens?.access}`,
        },
      });

      setUser(response.data);
    } catch (error) {
      console.log("Error fetching user:", error);
    }
  };

  useEffect(() => {
    if (authTokens) {
      fetchUserProfile();
    }
  }, [authTokens]);

  // Login User
  const loginUser = async (userData) => {
    setErrorMsg("");

    try {
      const response = await apiClient.post(
        "/auth/jwt/create/",
        userData
      );

      setAuthTokens(response.data);
      localStorage.setItem(
        "authTokens",
        JSON.stringify(response.data)
      );
    } catch (error) {
      setErrorMsg(
        error.response?.data?.detail || "Login failed"
      );
    }
  };

  // Register User
  const registerUser = async (userData) => {
    setErrorMsg("");

    try {
      await apiClient.post("/auth/users/", userData);

      return {
        success: true,
        message:
          "Registration successful. Check your email to activate your account.",
      };
    } catch (error) {
      if (error.response?.data) {
        const errorMessage = Object.values(error.response.data)
          .flat()
          .join("\n");

        setErrorMsg(errorMessage);

        return {
          success: false,
          message: errorMessage,
        };
      }

      const message =
        "Registration failed. Please try again.";

      setErrorMsg(message);

      return {
        success: false,
        message,
      };
    }
  };

  // Logout User
  const logoutUser = () => {
    setAuthTokens(null);
    setUser(null);
    localStorage.removeItem("authTokens");
  };

  return {
    user,
    authTokens,
    errorMsg,
    loginUser,
    registerUser,
    logoutUser,
  };
};

export default useAuth;
