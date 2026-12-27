import { FaMinus, FaPlus } from "react-icons/fa6";
import { t } from "../lib/i18n";

const QuantityInput = ({ value, max, onChange, disabled, label }) => (
  <div className="join" role="group" aria-label={label}>
    <button
      type="button"
      className="btn join-item"
      aria-label={t("Decrease quantity")}
      disabled={disabled || value <= 1}
      onClick={() => onChange(value - 1)}
    >
      <FaMinus aria-hidden="true" />
    </button>
    <output className="join-item grid w-12 place-items-center border border-base-300">{value}</output>
    <button
      type="button"
      className="btn join-item"
      aria-label={t("Increase quantity")}
      disabled={disabled || value >= max}
      onClick={() => onChange(value + 1)}
    >
      <FaPlus aria-hidden="true" />
    </button>
  </div>
);

export default QuantityInput;
