import { Link } from "react-router";
import { formatMoney } from "../../lib/format";
import { t } from "../../lib/i18n";

const CartSummary = ({ total }) => (
  <section className="rounded-box border border-base-300 p-5">
    <h2 className="text-lg font-semibold">{t("Order summary")}</h2>
    <p className="my-4 flex justify-between font-semibold">
      <span>{t("Total")}</span>
      <span data-testid="cart-total">{formatMoney(total)}</span>
    </p>
    <Link to="/dashboard/checkout" className="btn btn-primary w-full">
      {t("Go to checkout")}
    </Link>
  </section>
);

export default CartSummary;
