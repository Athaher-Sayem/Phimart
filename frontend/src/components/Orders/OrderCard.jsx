import { Link } from "react-router";
import { formatDate, formatMoney } from "../../lib/format";
import { t } from "../../lib/i18n";

// Mirrors OrderService.NEXT_STATUSES in the API, which has the final say.
const NEXT_STATUS = {
  "Not Paid": "Ready To Ship",
  "Ready To Ship": "Shipped",
  Shipped: "Delivered",
};
const CANCELLABLE = ["Not Paid", "Ready To Ship"];
const BADGES = { "Not Paid": "badge-warning", Delivered: "badge-success", Canceled: "badge-neutral" };

const paymentNote = ({ payment_method, paid_at, status }) => {
  const online = payment_method === "Online";
  if (status === "Canceled") return online && paid_at ? t("Paid online, refund due") : t(payment_method);
  if (paid_at) return online ? t("Paid online") : t("Paid in cash");
  return online ? t("Waiting for online payment") : t("Cash on delivery");
};

const OrderCard = ({ order, isStaff, onPay, onCancel, onStatus }) => {
  const next = NEXT_STATUS[order.status];
  const unpaidOnline = order.payment_method === "Online" && !order.paid_at;
  const canCancel = CANCELLABLE.includes(order.status) && (isStaff || !order.paid_at);
  return (
    <article className="rounded-box border border-base-300 bg-base-100 p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">{t("Order {id}", { id: order.id.slice(0, 8) })}</h2>
          <p className="text-sm text-base-content/70">{t("Placed on {date}", { date: formatDate(order.created_at) })}</p>
        </div>
        <span className={`badge ${BADGES[order.status] ?? "badge-info"}`}>{t(order.status)}</span>
      </header>
      <ul className="my-4 divide-y divide-base-300 border-y border-base-300">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4 py-2">
            <span>
              {item.quantity} ×{" "}
              <Link to={`/shop/${item.product.id}`} className="hover:underline">
                {item.product.name}
              </Link>
            </span>
            <span>{formatMoney(item.total_price)}</span>
          </li>
        ))}
        {Number(order.discount) > 0 && (
          <li className="flex justify-between gap-4 py-2">
            <span>{t("Discount")}</span>
            <span>-{formatMoney(order.discount)}</span>
          </li>
        )}
      </ul>
      <p className="mb-4 text-sm text-base-content/70">
        {paymentNote(order)}.{" "}
        {t("Deliver to {address}, phone {phone}", { address: order.shipping_address, phone: order.phone_number })}
      </p>
      <footer className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-semibold">{t("Total {price}", { price: formatMoney(order.total_price) })}</span>
        <div className="flex gap-2">
          {onPay && unpaidOnline && order.status === "Not Paid" && (
            <button className="btn btn-primary btn-sm" onClick={onPay}>
              {t("Pay now")}
            </button>
          )}
          {canCancel && (
            <button className="btn btn-sm" onClick={onCancel}>
              {t("Cancel order")}
            </button>
          )}
          {isStaff && next && !unpaidOnline && (
            <button className="btn btn-primary btn-sm" onClick={() => onStatus(next)}>
              {t("Mark as {status}", { status: t(next) })}
            </button>
          )}
        </div>
      </footer>
    </article>
  );
};

export default OrderCard;
