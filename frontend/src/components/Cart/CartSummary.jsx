import { formatMoney } from "../../lib/format";

const CartSummary = ({ total, busy, onCheckout }) => (
  <section className="rounded-box border border-base-300 p-5">
    <h2 className="text-lg font-semibold">Order summary</h2>
    <p className="my-4 flex justify-between font-semibold">
      <span>Total</span>
      <span data-testid="cart-total">{formatMoney(total)}</span>
    </p>
    <button className="btn btn-primary w-full" disabled={busy} onClick={onCheckout}>
      {busy ? "Please wait..." : "Place order"}
    </button>
  </section>
);

export default CartSummary;
