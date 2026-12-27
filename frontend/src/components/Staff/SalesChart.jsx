import { useState } from "react";
import { formatDate, formatMoney } from "../../lib/format";

/** A round number at or above the largest value, for the top of the scale. */
const niceTop = (value) => {
  if (value <= 0) return 1;
  const unit = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((step) => step * unit).find((top) => top >= value);
};

const SalesChart = ({ daily }) => {
  const [active, setActive] = useState(null);
  const top = niceTop(Math.max(...daily.map((day) => Number(day.total))));
  const shown = active === null ? null : daily[active];
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((index) => Math.min(daily.length - 1, Math.max(0, (index ?? daily.length) + step)));
  };

  return (
    <figure>
      <figcaption className="flex flex-wrap justify-between gap-2">
        <span className="font-semibold">Sales per day</span>
        <span className="text-sm text-base-content/70" aria-live="polite">
          {shown
            ? `${formatDate(shown.day)}: ${formatMoney(shown.total)}, ${shown.orders} orders`
            : "Point at a bar for details"}
        </span>
      </figcaption>
      <div className="mt-4 flex gap-3">
        <div className="flex h-48 flex-col justify-between text-right text-xs text-base-content/70">
          <span>{formatMoney(top)}</span>
          <span>{formatMoney(0)}</span>
        </div>
        <div
          className="flex h-48 grow items-stretch border-t border-b border-base-300"
          tabIndex={0}
          role="group"
          aria-label="Sales per day. Use the left and right arrow keys to read each day."
          onKeyDown={onKeyDown}
          onMouseLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
        >
          {daily.map((day, index) => (
            <div
              key={day.day}
              className={`flex min-w-0 flex-1 items-end justify-center px-px ${index === active ? "bg-base-200" : ""}`}
              onMouseEnter={() => setActive(index)}
              onClick={() => setActive(index)}
            >
              <div
                className="w-full max-w-6 rounded-t-sm bg-primary"
                style={{ height: `${(Number(day.total) / top) * 100}%` }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1 flex justify-between pl-16 text-xs text-base-content/70">
        <span>{formatDate(daily[0].day)}</span>
        <span>{formatDate(daily.at(-1).day)}</span>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer">Show as a table</summary>
        <table className="table table-sm mt-2">
          <thead>
            <tr>
              <th>Day</th>
              <th className="text-right">Orders</th>
              <th className="text-right">Sales</th>
            </tr>
          </thead>
          <tbody>
            {daily
              .filter((day) => day.orders > 0)
              .map((day) => (
                <tr key={day.day}>
                  <td>{formatDate(day.day)}</td>
                  <td className="text-right">{day.orders}</td>
                  <td className="text-right">{formatMoney(day.total)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
};

export default SalesChart;
