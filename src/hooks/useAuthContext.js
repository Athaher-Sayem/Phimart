import { useContext } from "react"
import AuthContex from "../Contex/AuthContex"

const useAuthContex=()=>{
    return useContext(AuthContex);
}

export default useAuthContex;