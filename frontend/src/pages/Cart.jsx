import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import CartItemList from "../components/Cart/CartItemList";
import CartSummary from "../components/Cart/CartSummary";
import ErrorAlert from "../components/ErrorAlert";
import Loading from "../components/Loading";
import useCartContext from "../hooks/useCartContext";
import { apiError } from "../lib/format";

const Cart = () => {
  const { cart, refreshCart, updateItem, removeItem, placeOrder } = useCartContext();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Prices and stock may have changed since the cart was last loaded.
  useEffect(() => {
    refreshCart().catch((failure) => setError(apiError(failure)));
  }, [refreshCart]);

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      return await action();
    } catch (failure) {
      setError(apiError(failure));
    } finally {
      setBusy(false);
    }
  };

  const checkout = async () => {
    const order = await run(placeOrder);
    if (order) navigate("/dashboard/orders", { state: { placed: order.id } });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-bold">Your cart</h1>
      <ErrorAlert error={error} />
      {!cart && !error && <Loading />}
      {cart?.items.length === 0 && (
        <div className="py-16 text-center">
          <p>Your cart is empty.</p>
          <Link to="/shop" className="btn btn-primary mt-4">
            Browse products
          </Link>
        </div>
      )}
      {cart?.items.length > 0 && (
        <div className="mt-4 grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <CartItemList
            items={cart.items}
            busy={busy}
            onUpdate={(id, quantity) => run(() => updateItem(id, quantity))}
            onRemove={(id) => run(() => removeItem(id))}
          />
          <CartSummary total={cart.total_price} busy={busy} onCheckout={checkout} />
        </div>
      )}
    </div>
  );
};

export default Cart;
