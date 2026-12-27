import { useSearchParams } from "react-router";
import useApi from "../../hooks/useApi";
import ErrorAlert from "../ErrorAlert";
import Loading from "../Loading";
import ProductItem from "../Products/ProductItem";
import FilterSection from "./FilterSection";
import Pagination from "./Pagination";
import { t } from "../../lib/i18n";

const PAGE_SIZE = 10; // matches DefaultPagiantion in the API

const ShopPage = () => {
  // Filters live in the URL, so a search can be shared, refreshed and navigated back to.
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;

  const query = new URLSearchParams({ page });
  const apiNames = { category: "category_id", min: "price__gt", max: "price__lt", q: "search", sort: "ordering" };
  Object.entries(apiNames).forEach(([name, apiName]) => {
    if (params.get(name)) query.set(apiName, params.get(name));
  });

  const { data, error, loading } = useApi(`/products/?${query}`);
  const { data: categories } = useApi("/categories/");

  const updateParams = (changes) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete("page");
        Object.entries(changes).forEach(([key, value]) =>
          value ? next.set(key, value) : next.delete(key)
        );
        return next;
      },
      { replace: !("page" in changes) }
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{t("Shop")}</h1>
      <FilterSection params={params} categories={categories ?? []} onChange={updateParams} />
      <ErrorAlert error={error} />
      {loading && <Loading />}
      {!loading && data && (
        <>
          <p className="mb-4 text-sm text-base-content/70" aria-live="polite">
            {data.count === 1 ? t("1 product") : t("{n} products", { n: data.count })}
          </p>
          {data.count === 0 && (
            <div className="py-12 text-center">
              <p>{t("No products match these filters.")}</p>
              <button className="btn mt-4" onClick={() => setParams({})}>
                {t("Clear filters")}
              </button>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {data.results.map((product) => (
              <ProductItem product={product} key={product.id} />
            ))}
          </div>
          <Pagination
            totalPages={Math.ceil(data.count / PAGE_SIZE)}
            currentPage={page}
            onChange={(next) => updateParams({ page: String(next) })}
          />
        </>
      )}
    </div>
  );
};

export default ShopPage;
