import { useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import useApi from "../../hooks/useApi";
import { apiError } from "../../lib/format";
import apiClient from "../../services/api-client";
import ErrorAlert from "../ErrorAlert";
import { t } from "../../lib/i18n";

const WishlistButton = ({ product }) => {
  const { data: wishes, setData } = useApi("/wishlist/");
  const [error, setError] = useState("");
  if (!wishes) return null;
  const saved = wishes.some((wish) => wish.id === product.id);

  const toggle = async () => {
    setError("");
    try {
      await apiClient[saved ? "delete" : "put"](`/wishlist/${product.id}/`);
      setData((current) =>
        saved ? current.filter((wish) => wish.id !== product.id) : [...current, product]
      );
    } catch (failure) {
      setError(apiError(failure));
    }
  };

  return (
    <div className="mt-4">
      <button className="btn btn-ghost" onClick={toggle}>
        {saved ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
        {saved ? t("Remove from wishlist") : t("Save to wishlist")}
      </button>
      <ErrorAlert error={error} />
    </div>
  );
};

export default WishlistButton;
