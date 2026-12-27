import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import useAuthContext from "../../hooks/useAuthContext";
import useCartContext from "../../hooks/useCartContext";
import { apiError } from "../../lib/format";
import ErrorAlert from "../ErrorAlert";
import QuantityInput from "../QuantityInput";
import { t } from "../../lib/i18n";

const AddToCartButton = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const { user } = useAuthContext();
  const { addItem } = useCartContext();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const addToCart = async () => {
    if (!user) {
      navigate("/login", { state: { from: pathname } });
      return;
    }
    setStatus("adding");
    setError("");
    try {
      await addItem(product.id, quantity);
      setStatus("added");
    } catch (failure) {
      setError(apiError(failure));
      setStatus("idle");
    }
  };

  if (product.stock === 0) return null;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <QuantityInput label={t("Quantity")} value={quantity} max={product.stock} onChange={setQuantity} />
        <button className="btn btn-primary grow" onClick={addToCart} disabled={status === "adding"}>
          {status === "adding" ? t("Adding...") : t("Add to cart")}
        </button>
      </div>
      <ErrorAlert error={error} />
      {status === "added" && (
        <div role="status" className="alert alert-success alert-soft">
          {t("Added to your cart.")}
          <Link to="/dashboard/cart" className="link">
            {t("View cart")}
          </Link>
        </div>
      )}
    </div>
  );
};

export default AddToCartButton;
