import {  createContext, useState } from "react";
import apiClient from "../services/api-client";
import useAuth from "../hooks/useAuth";


const AuthContex = createContext();

export const AuthProvider = ({children}) =>{

   const allContex = useAuth()
   console.log("🔄 AuthProvider rendering");
   console.log("🔄 AuthProvider user state:", allContex.user);
   console.log("🔄 AuthProvider full context:", allContex);

    return(
        <AuthContex.Provider value={allContex}>
            {children}
        </AuthContex.Provider>
    )
}

export default AuthContex;