import { useState } from "react";
import { useForm } from "react-hook-form";
import useApi from "../../hooks/useApi";
import useAuthContext from "../../hooks/useAuthContext";
import { apiError, formatDate } from "../../lib/format";
import apiClient from "../../services/api-client";
import ErrorAlert from "../ErrorAlert";
import Loading from "../Loading";
import Rating from "../Rating";
import { t } from "../../lib/i18n";

const ReviewForm = ({ url, onSaved }) => {
  const { register, handleSubmit, formState } = useForm({ defaultValues: { ratings: "5", comment: "" } });
  const { errors, isSubmitting } = formState;
  const [error, setError] = useState("");
  const onSubmit = async (review) => {
    try {
      const { data } = await apiClient.post(url, review);
      onSaved(data);
    } catch (failure) {
      setError(apiError(failure));
    }
  };
  return (
    <form className="mb-8 max-w-xl space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t("Your rating")}</span>
        <select className="select w-40" {...register("ratings")}>
          {[5, 4, 3, 2, 1].map((stars) => (
            <option key={stars} value={stars}>
              {stars === 1 ? t("1 star") : t("{n} stars", { n: stars })}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">{t("Your review")}</span>
        <textarea
          rows={3}
          className="textarea w-full"
          {...register("comment", { required: t("Write a few words") })}
        />
      </label>
      {errors.comment && <p className="text-sm text-error">{errors.comment.message}</p>}
      <ErrorAlert error={error} />
      <button className="btn btn-primary" disabled={isSubmitting}>
        {t("Post review")}
      </button>
    </form>
  );
};

const Reviews = ({ productId }) => {
  const { user } = useAuthContext();
  const url = `/products/${productId}/reviews/`;
  const { data: reviews, error, loading, setData } = useApi(url);
  const { data: permission, setData: setPermission } = useApi(user ? `${url}allowed/` : null);

  const onSaved = (review) => {
    setData((current) => [review, ...current]);
    setPermission(() => ({ allowed: false }));
  };

  return (
    <section className="mt-16">
      <h2 className="mb-6 text-xl font-bold">{t("Reviews")}</h2>
      {permission?.allowed && reviews && <ReviewForm url={url} onSaved={onSaved} />}
      {loading && <Loading />}
      <ErrorAlert error={error} />
      {reviews?.length === 0 && (
        <p className="text-base-content/70">{t("No reviews yet. Customers can review after delivery.")}</p>
      )}
      <ul className="divide-y divide-base-300">
        {reviews?.map((review) => (
          <li key={review.id} className="py-4">
            <div className="flex flex-wrap gap-3">
              <Rating value={review.ratings} />
              <span className="font-medium">{review.user.name || t("Customer")}</span>
              <span className="text-sm text-base-content/70">{formatDate(review.created_at)}</span>
            </div>
            <p className="mt-2 break-words">{review.comment}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Reviews;
