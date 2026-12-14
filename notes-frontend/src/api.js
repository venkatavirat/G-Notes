import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

if (!configuredApiUrl) {
  throw new Error("VITE_API_URL must be configured with the backend API URL.");
}

let parsedApiUrl;
try {
  parsedApiUrl = new URL(configuredApiUrl);
} catch {
  throw new Error("VITE_API_URL must be an absolute URL.");
}

const isLoopbackHost = parsedApiUrl.hostname === "localhost"
  || parsedApiUrl.hostname.endsWith(".localhost")
  || ["127.0.0.1", "[::1]"].includes(parsedApiUrl.hostname);
const isLocalPageHost = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

if (import.meta.env.PROD && !isLocalPageHost && (parsedApiUrl.protocol !== "https:" || isLoopbackHost)) {
  throw new Error("Production VITE_API_URL must use HTTPS and a deployed backend host.");
}

const API_URL = configuredApiUrl.replace(/\/$/, "");

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isAuthRequest = requestUrl.startsWith("/auth/");

    if (!isAuthRequest && status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new CustomEvent("auth:expired"));
    }

    return Promise.reject(error);
  }
);

export default api;