import { FaRegTrashAlt } from "react-icons/fa";
import { Link } from "react-router";
import { formatMoney } from "../../lib/format";
import QuantityInput from "../QuantityInput";
import { t } from "../../lib/i18n";

const CartItemList = ({ items, busy, onUpdate, onRemove }) => (
  <ul className="divide-y divide-base-300">
    {items.map(({ id, product, quantity, total_price }) => (
      <li key={id} className="flex flex-wrap items-center gap-4 py-4">
        <div className="min-w-40 grow">
          <Link to={`/shop/${product.id}`} className="font-medium hover:underline">
            {product.name}
          </Link>
          <p className="text-sm text-base-content/70">{t("{price} each", { price: formatMoney(product.price) })}</p>
        </div>
        <QuantityInput
          label={t("Quantity of {name}", { name: product.name })}
          value={quantity}
          max={Infinity}
          disabled={busy}
          onChange={(next) => onUpdate(id, next)}
        />
        <span className="w-24 text-right font-semibold">{formatMoney(total_price)}</span>
        <button
          className="btn btn-square btn-ghost"
          aria-label={t("Remove {name} from cart", { name: product.name })}
          disabled={busy}
          onClick={() => onRemove(id)}
        >
          <FaRegTrashAlt aria-hidden="true" />
        </button>
      </li>
    ))}
  </ul>
);

export default CartItemList;
