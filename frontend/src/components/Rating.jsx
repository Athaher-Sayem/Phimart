const Rating = ({ value, count }) => (
  <span className="text-sm">
    <span aria-hidden="true" className="text-amber-600">
      {"★".repeat(Math.round(value))}
      <span className="text-base-300">{"★".repeat(5 - Math.round(value))}</span>
    </span>
    <span className="sr-only">Rated {value.toFixed(1)} out of 5</span>
    {count !== undefined && <span className="ml-1 text-base-content/70">({count})</span>}
  </span>
);

export default Rating;
