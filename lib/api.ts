// src/lib/api.ts - SSR SAFE VERSION
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from "axios";

interface ApiClient {
  setToken(token: string): void;
  get<T>(endpoint: string): Promise<T>;
  post<T>(endpoint: string, data?: unknown): Promise<T>;
  put<T>(endpoint: string, data?: unknown): Promise<T>;
  delete<T>(endpoint: string): Promise<T>;
}

class ApiClientImpl implements ApiClient {
  private client: AxiosInstance;
  private refreshing: Promise<any> | null = null;
  private baseURL: string =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

  constructor() {
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: { "Content-Type": "application/json" },
    });

    // ✅ FIXED: SSR-safe request interceptor
    this.client.interceptors.request.use((config) => {
      if (typeof window !== "undefined") {
        // Only client-side
        const token = localStorage.getItem("token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });

    // ✅ FIXED: SSR-safe response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & {
          _retry?: boolean;
        };

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (!this.refreshing && typeof window !== "undefined") {
            this.refreshing = this.refreshToken();
          }
          return this.refreshing
            ?.then(() => {
              if (typeof window !== "undefined") {
                originalRequest._retry = true;
                const newToken = localStorage.getItem("token");
                if (newToken) {
                  originalRequest.headers = {
                    ...originalRequest.headers,
                    Authorization: `Bearer ${newToken}`,
                  };
                }
                return this.client(originalRequest);
              }
              return Promise.reject(error);
            })
            .catch(() => {
              if (typeof window !== "undefined") {
                localStorage.removeItem("token");
                window.location.href = "/login";
              }
              return Promise.reject(error);
            })
            .finally(() => {
              this.refreshing = null;
            });
        }
        return Promise.reject(error);
      }
    );
  }

  private async refreshToken() {
    if (typeof window === "undefined") {
      throw new Error("Cannot refresh token during SSR");
    }

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) throw new Error("No refresh token");

    const response = await axios.post(`${this.baseURL}/auth/refresh`, {
      refreshToken,
    });
    const { token, refreshToken: newRefreshToken } = response.data;
    localStorage.setItem("token", token);
    if (newRefreshToken) localStorage.setItem("refreshToken", newRefreshToken);
    return response;
  }

  setToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    const { data } = await this.client.get<T>(endpoint);
    return data;
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    const { data: response } = await this.client.post<T>(endpoint, data);
    return response;
  }

  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    const { data: response } = await this.client.put<T>(endpoint, data);
    return response;
  }

  async delete<T>(endpoint: string): Promise<T> {
    const { data } = await this.client.delete<T>(endpoint);
    return data;
  }
}

export const apiClient = new ApiClientImpl();
