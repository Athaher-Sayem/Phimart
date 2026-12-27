import { FaRegTrashAlt } from "react-icons/fa";
import { Link } from "react-router";
import { formatMoney } from "../../lib/format";
import QuantityInput from "../QuantityInput";

const CartItemList = ({ items, busy, onUpdate, onRemove }) => (
  <ul className="divide-y divide-base-300">
    {items.map(({ id, product, quantity, total_price }) => (
      <li key={id} className="flex flex-wrap items-center gap-4 py-4">
        <div className="min-w-40 grow">
          <Link to={`/shop/${product.id}`} className="font-medium hover:underline">
            {product.name}
          </Link>
          <p className="text-sm text-base-content/70">{formatMoney(product.price)} each</p>
        </div>
        <QuantityInput
          label={`Quantity of ${product.name}`}
          value={quantity}
          max={Infinity}
          disabled={busy}
          onChange={(next) => onUpdate(id, next)}
        />
        <span className="w-24 text-right font-semibold">{formatMoney(total_price)}</span>
        <button
          className="btn btn-square btn-ghost"
          aria-label={`Remove ${product.name} from cart`}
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
