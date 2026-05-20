import axios from "axios";

export default axios.create(
   {
    baseURL: "https://phimart-omega.vercel.app/api/v1",
   }
);