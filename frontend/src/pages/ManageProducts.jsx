import { useSearchParams, Link } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Loading from "../components/Loading";
import Pagination from "../components/Shop/Pagination";
import useApi from "../hooks/useApi";
import { formatMoney } from "../lib/format";

const ManageProducts = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const search = params.get("q") ?? "";
  const query = new URLSearchParams({ page, search });
  const { data, error, loading } = useApi(`/products/?${query}`);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="grow text-2xl font-bold">Products</h1>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setParams({ q: new FormData(event.currentTarget).get("q") });
          }}
        >
          <input
            key={search}
            type="search"
            name="q"
            className="input"
            placeholder="Search products"
            aria-label="Search products"
            defaultValue={search}
          />
        </form>
        <Link to="/dashboard/products/new" className="btn btn-primary">
          Add product
        </Link>
      </div>
      <ErrorAlert error={error} />
      {loading && <Loading />}
      {!loading && data && (
        <>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Stock</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <Link to={`/dashboard/products/${product.id}`} className="font-medium hover:underline">
                        {product.name}
                      </Link>
                    </td>
                    <td className="text-right">{formatMoney(product.price)}</td>
                    <td className="text-right">{product.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.count === 0 && <p className="py-8 text-center">No products match this search.</p>}
          <Pagination
            totalPages={Math.ceil(data.count / 10)}
            currentPage={page}
            onChange={(next) => setParams({ q: search, page: String(next) })}
          />
        </>
      )}
    </div>
  );
};

export default ManageProducts;
