import { Link } from "react-router";
import useApi from "../../../hooks/useApi";
import ErrorAlert from "../../ErrorAlert";

const Category = () => {
  const { data: categories, error } = useApi("/categories/");
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h2 className="mb-6 text-2xl font-bold">Browse by category</h2>
      <ErrorAlert error={error} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories?.map((category) => (
          <Link
            key={category.id}
            to={`/shop?category=${category.id}`}
            className="rounded-box border border-base-300 p-5 transition-shadow hover:shadow-lg"
          >
            <h3 className="text-lg font-semibold">{category.name}</h3>
            <p className="mt-1 text-base-content/70">{category.description}</p>
            <p className="mt-4 text-sm">{category.product_count} products</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Category;
