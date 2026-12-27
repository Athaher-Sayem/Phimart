const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatMoney = (value) => money.format(Number(value) || 0);

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Turn any API or network failure into one readable message. */
export const apiError = (error, fallback = "Something went wrong. Please try again.") => {
  if (!error.response) return "Cannot reach the shop right now. Check your connection and try again.";
  const { data, status } = error.response;
  if (status === 503 && data?.detail) return data.detail;
  if (status >= 500 || !data || typeof data !== "object") return fallback;
  return Object.values(data).flat().join(" ") || fallback;
};
