import { useState } from "react";
import { apiError } from "../../lib/format";
import apiClient from "../../services/api-client";
import ErrorAlert from "../ErrorAlert";

const ProductPhotos = ({ product, onChange }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = `/products/${product.id}/images/`;

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(apiError(failure, "The photo could not be saved. Check that image storage is set up."));
    } finally {
      setBusy(false);
    }
  };

  const upload = (event) => {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    const form = new FormData();
    form.append("image", file);
    run(async () => {
      const { data } = await apiClient.post(url, form);
      onChange((images) => [...images, data]);
    }).finally(() => {
      input.value = "";
    });
  };

  const remove = (id) =>
    run(async () => {
      await apiClient.delete(`${url}${id}/`);
      onChange((images) => images.filter((image) => image.id !== id));
    });

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">Photos</h2>
      <ErrorAlert error={error} />
      <ul className="my-4 flex flex-wrap gap-4">
        {product.images.map(({ id, image }, index) => (
          <li key={id} className="w-32 text-center">
            <img src={image} alt={`Photo ${index + 1}`} className="aspect-square w-full rounded-box object-contain" />
            <button className="btn btn-ghost btn-sm mt-1" disabled={busy} onClick={() => remove(id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">{busy ? "Working..." : "Add a photo"}</span>
        <input type="file" accept="image/*" className="file-input" disabled={busy} onChange={upload} />
      </label>
    </section>
  );
};

export default ProductPhotos;
