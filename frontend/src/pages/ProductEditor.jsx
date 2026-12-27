import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import ErrorAlert from "../components/ErrorAlert";
import Field from "../components/Field";
import Loading from "../components/Loading";
import ProductPhotos from "../components/Staff/ProductPhotos";
import useApi from "../hooks/useApi";
import { apiError } from "../lib/format";
import apiClient from "../services/api-client";

const EMPTY = { name: "", description: "", price: "", stock: "", category: "" };

const ProductForm = ({ product, categories }) => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { register, handleSubmit, reset, formState } = useForm({ defaultValues: product ?? EMPTY });
  const { errors, isSubmitting, dirtyFields } = formState;

  const onSubmit = async (form) => {
    setError("");
    setMessage("");
    try {
      if (!product) {
        const { data } = await apiClient.post("/products/", form);
        navigate(`/dashboard/products/${data.id}`, { replace: true });
        return;
      }
      // Send only what changed: stock may have dropped since this page was opened.
      const changes = Object.fromEntries(Object.keys(dirtyFields).map((name) => [name, form[name]]));
      const { data } = await apiClient.patch(`/products/${product.id}/`, changes);
      reset(data);
      setMessage("The product is saved.");
    } catch (failure) {
      setError(apiError(failure));
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setError("");
    try {
      await apiClient.delete(`/products/${product.id}/`);
      navigate("/dashboard/products", { replace: true });
    } catch (failure) {
      setError(apiError(failure));
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field id="name" label="Name" error={errors.name} {...register("name", { required: "Enter a name" })} />
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          className="textarea w-full"
          {...register("description", { required: "Enter a description" })}
        />
        {errors.description && <p className="mt-1 text-sm text-error">{errors.description.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          id="price"
          label="Price (USD)"
          type="number"
          min="0"
          step="0.01"
          error={errors.price}
          {...register("price", {
            required: "Enter a price",
            min: { value: 0, message: "Use 0 or more" },
          })}
        />
        <Field
          id="stock"
          label="Stock"
          type="number"
          min="0"
          step="1"
          error={errors.stock}
          {...register("stock", {
            required: "Enter the stock",
            min: { value: 0, message: "Use 0 or more" },
          })}
        />
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="category">
            Category
          </label>
          <select id="category" className="select w-full" {...register("category", { required: "Choose a category" })}>
            <option value="">Choose one</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-error">{errors.category.message}</p>}
        </div>
      </div>
      <ErrorAlert error={error} />
      {message && (
        <div role="status" className="alert alert-success alert-soft">
          {message}
        </div>
      )}
      <div className="flex gap-3">
        <button className="btn btn-primary" disabled={isSubmitting}>
          {product ? "Save changes" : "Add product"}
        </button>
        {product && (
          <button type="button" className="btn btn-ghost text-red-700" onClick={remove}>
            Delete product
          </button>
        )}
      </div>
    </form>
  );
};

const ExistingProduct = ({ id, categories }) => {
  const { data: product, error, loading, setData } = useApi(`/products/${id}/`);
  if (loading) return <Loading />;
  if (!product) return <ErrorAlert error={error} />;
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Edit product</h1>
      <ProductForm key={product.id} product={product} categories={categories} />
      <ProductPhotos
        product={product}
        onChange={(update) => setData((current) => ({ ...current, images: update(current.images) }))}
      />
    </>
  );
};

const ProductEditor = () => {
  const { productId } = useParams();
  const { data: categories, error } = useApi("/categories/");
  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/dashboard/products" className="mb-4 inline-block text-sm hover:underline">
        Back to products
      </Link>
      <ErrorAlert error={error} />
      {!categories && !error && <Loading />}
      {categories && productId && <ExistingProduct id={productId} categories={categories} />}
      {categories && !productId && (
        <>
          <h1 className="mb-6 text-2xl font-bold">Add product</h1>
          <ProductForm categories={categories} />
        </>
      )}
    </div>
  );
};

export default ProductEditor;
