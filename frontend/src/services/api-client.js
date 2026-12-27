import axios from "axios";

const TOKENS_KEY = "authTokens";
const baseURL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

export const getTokens = () => {
  try {
    return JSON.parse(localStorage.getItem(TOKENS_KEY));
  } catch {
    return null;
  }
};
export const saveTokens = (tokens) => localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
export const clearTokens = () => localStorage.removeItem(TOKENS_KEY);

const apiClient = axios.create({ baseURL });

apiClient.interceptors.request.use((config) => {
  const access = getTokens()?.access;
  if (access) config.headers.Authorization = `JWT ${access}`;
  return config;
});

// Several requests can expire together; they share one refresh.
let refreshing = null;
const refreshAccess = () => {
  refreshing ??= axios
    .post(`${baseURL}/auth/jwt/refresh/`, { refresh: getTokens()?.refresh })
    .then(({ data }) => saveTokens({ ...getTokens(), ...data }))
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

apiClient.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  const canRetry = response?.status === 401 && config && !config.retried && getTokens()?.refresh;
  if (!canRetry || config.url.startsWith("/auth/jwt/")) throw error;
  try {
    await refreshAccess();
  } catch (refreshError) {
    if (refreshError.response) {
      clearTokens();
      window.dispatchEvent(new Event("auth:expired"));
    }
    throw error;
  }
  return apiClient({ ...config, retried: true });
});

export const openPaymentPage = async (orderId) => {
  const { data } = await apiClient.post(`/orders/${orderId}/pay/`);
  return data.url;
};

export default apiClient;
