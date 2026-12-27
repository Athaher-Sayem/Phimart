import { createContext } from "react";
import useAuthContext from "../hooks/useAuthContext";
import useCart from "../hooks/useCart";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuthContext();
  return <CartContext.Provider value={useCart(user)}>{children}</CartContext.Provider>;
};

export default CartContext;
