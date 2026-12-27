import { useCallback, useEffect, useState } from "react";
import { apiError } from "../lib/format";
import { t } from "../lib/i18n";
import apiClient from "../services/api-client";

/** Load a URL and keep its loading and error state. A null URL loads nothing. */
const useApi = (url) => {
  const [result, setResult] = useState({ url: null, data: null, error: "" });

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    apiClient
      .get(url, { signal: controller.signal })
      .then(({ data }) => setResult({ url, data, error: "" }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        const message =
          error.response?.status === 404 ? t("We could not find that.") : apiError(error);
        setResult({ url, data: null, error: message });
      });
    return () => controller.abort();
  }, [url]);

  const setData = useCallback(
    (update) => setResult((previous) => ({ ...previous, data: update(previous.data) })),
    []
  );
  const loading = result.url !== url;
  return { data: url ? result.data : null, error: loading ? "" : result.error, loading, setData };
};

export default useApi;
