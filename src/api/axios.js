import axios from "axios";

import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from "../auth/tokenStore";

const config = {
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};

// Used for protected API requests.
const api = axios.create(config);

// Separate instance for authentication.
// Prevents recursive interceptor calls.
export const authApi = axios.create(config);

let refreshPromise = null;

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = authApi
      .post("/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.access_token);
        return data;
      })
      .catch((error) => {
        clearAccessToken();

        window.dispatchEvent(new Event("auth:expired"));

        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Request interceptor.
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor.
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const currentToken = getAccessToken();

      const sentToken = originalRequest.headers?.Authorization;

      // Another request may have already
      // refreshed the expired token.
      if (currentToken && sentToken !== `Bearer ${currentToken}`) {
        originalRequest.headers.Authorization = `Bearer ${currentToken}`;

        return api(originalRequest);
      }

      const data = await refreshAccessToken();

      originalRequest.headers.Authorization = `Bearer ${data.access_token}`;

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export default api;
