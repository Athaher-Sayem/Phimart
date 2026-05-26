import {  createContext, useState } from "react";
import apiClient from "../services/api-client";


const AuthContex = createContext();

export const AuthProvider = ({children}) =>{


    const getToken = ()=>{
        const token = localStorage.getItem("authTokens");
        return token ? JSON.parse(token) : null;
    }

    const [authTokens,setAuthTokens] = useState(getToken());

    //login
    const loginUser = async(email,password)=>{
       const response = await apiClient.post("/auth/jwt/create/",{
            email,
            password,
        });
        console.log(response.data)
    }

    return(
        <AuthContex.Provider value={{loginUser}}>
            {children}
        </AuthContex.Provider>
    )
}

export default AuthContex;