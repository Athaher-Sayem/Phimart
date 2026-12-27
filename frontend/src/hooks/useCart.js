import { useCallback, useEffect, useState } from "react";
import apiClient from "../services/api-client";

const useCart = (user) => {
  const [storedCart, setCart] = useState(null);
  const userId = user?.id;
  // Never show one customer's cart to the next person who signs in.
  const cart = userId && storedCart?.user === userId ? storedCart : null;

  // The API returns the existing cart, or creates the first one.
  const refreshCart = useCallback(async () => {
    const { data } = await apiClient.post("/carts/");
    setCart(data);
    return data;
  }, []);

  useEffect(() => {
    if (!userId) return;
    apiClient
      .post("/carts/")
      .then(({ data }) => setCart(data))
      .catch(() => {});
  }, [userId]);

  const addItem = async (productId, quantity) => {
    const { id } = cart ?? (await refreshCart());
    await apiClient.post(`/carts/${id}/items/`, { product_id: productId, quantity });
    await refreshCart();
  };

  const updateItem = async (itemId, quantity) => {
    await apiClient.patch(`/carts/${cart.id}/items/${itemId}/`, { quantity });
    await refreshCart();
  };

  const removeItem = async (itemId) => {
    await apiClient.delete(`/carts/${cart.id}/items/${itemId}/`);
    await refreshCart();
  };

  const placeOrder = async (details) => {
    const { data } = await apiClient.post("/orders/", { cart_id: cart.id, ...details });
    setCart(null);
    return data;
  };

  const itemCount = cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;
  return { cart, itemCount, refreshCart, addItem, updateItem, removeItem, placeOrder };
};

export default useCart;
