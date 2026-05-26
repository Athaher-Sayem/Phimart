import {  createContext, useState } from "react";
import apiClient from "../services/api-client";
import useAuth from "../hooks/useAuth";


const AuthContex = createContext();

export const AuthProvider = ({children}) =>{


   const allContex = useAuth()

    return(
        <AuthContex.Provider value={allContex}>
            {children}
        </AuthContex.Provider>
    )
}

export default AuthContex;