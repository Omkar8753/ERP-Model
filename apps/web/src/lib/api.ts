import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

export const SESSION_EXPIRED_EVENT = "erp:session-expired";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" }
});

let refreshRequest: Promise<void> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryConfig | undefined;
    const url = request?.url ?? "";
    if (
      error.response?.status !== 401 ||
      !request ||
      request._retry ||
      url.includes("/auth/login") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout")
    ) {
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      if (!refreshRequest) {
        refreshRequest = api.post("/auth/refresh").then(() => undefined);
      }
      await refreshRequest;
      return await api(request);
    } catch (refreshError) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
      return Promise.reject(refreshError);
    } finally {
      refreshRequest = null;
    }
  }
);

export default api;
