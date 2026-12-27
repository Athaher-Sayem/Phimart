import { useEffect, useState } from "react";
import { Link } from "react-router";
import CartItemList from "../components/Cart/CartItemList";
import CartSummary from "../components/Cart/CartSummary";
import ErrorAlert from "../components/ErrorAlert";
import Loading from "../components/Loading";
import useCartContext from "../hooks/useCartContext";
import { apiError } from "../lib/format";
import { t } from "../lib/i18n";

const Cart = () => {
  const { cart, refreshCart, updateItem, removeItem } = useCartContext();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Prices and stock may have changed since the cart was last loaded.
  useEffect(() => {
    refreshCart().catch((failure) => setError(apiError(failure)));
  }, [refreshCart]);

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(apiError(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-bold">{t("Your cart")}</h1>
      <ErrorAlert error={error} />
      {!cart && !error && <Loading />}
      {cart?.items.length === 0 && (
        <div className="py-16 text-center">
          <p>{t("Your cart is empty.")}</p>
          <Link to="/shop" className="btn btn-primary mt-4">
            {t("Browse products")}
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
          <CartSummary total={cart.total_price} />
        </div>
      )}
    </div>
  );
};

export default Cart;
