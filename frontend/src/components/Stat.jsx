const Stat = ({ title, value }) => (
  <div className="rounded-box border border-base-300 bg-base-100 p-5">
    <p className="text-sm text-base-content/70">{title}</p>
    <p className="mt-1 text-2xl font-bold">{value}</p>
  </div>
);

export default Stat;
