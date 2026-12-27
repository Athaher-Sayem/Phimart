const FilterSection = ({ params, categories, onChange }) => {
  const value = (name) => params.get(name) ?? "";
  // Typed filters apply on Enter or when leaving the field, not on every key press.
  const typed = (name) => ({
    defaultValue: value(name),
    key: `${name}-${value(name)}`,
    onBlur: (event) => {
      if (event.target.value !== value(name)) onChange({ [name]: event.target.value });
    },
    onKeyDown: (event) => event.key === "Enter" && event.currentTarget.blur(),
  });

  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Search</span>
        <input type="search" className="input w-full" placeholder="Search products" {...typed("q")} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Category</span>
        <select
          className="select w-full"
          value={value("category")}
          onChange={(event) => onChange({ category: event.target.value })}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Price</legend>
        <div className="flex items-center gap-2">
          <input type="number" min="0" className="input w-full" placeholder="From" aria-label="Lowest price" {...typed("min")} />
          <input type="number" min="0" className="input w-full" placeholder="To" aria-label="Highest price" {...typed("max")} />
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Sort by</span>
        <select
          className="select w-full"
          value={value("sort")}
          onChange={(event) => onChange({ sort: event.target.value })}
        >
          <option value="">Newest</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
        </select>
      </label>
    </div>
  );
};

export default FilterSection;
