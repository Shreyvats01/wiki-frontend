import axios, { AxiosError } from "axios";
import { ApiResponse } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api";
type HttpMethod = "get" | "post" | "put" | "delete";

export class ApiError extends Error {
  constructor(public message: string, public status: number, public data?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data || "");
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    console.log(`API Response Status: ${response.status} (${response.config.url})`);
    const payload = response.data as ApiResponse<unknown>;
    
    if (!payload?.success) {
      throw new ApiError(payload?.message || "Success field is false", response.status, payload?.data);
    }
    
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status || 500;
    const data = error.response?.data as ApiResponse<unknown>;
    const message = data?.message || error.message;

    console.error(`❌ API Error (${error.config?.url}):`, message);

    if (status === 401 && typeof window !== "undefined") {
      // Avoid redirecting on public pages (like profile) if it fails 401
      // but let's see how we want to handle this.
      // Usually for "me" call we'd redirect.
      // window.location.href = "/auth/login";
    }

    throw new ApiError(message, status, data?.data);
  }
);

export async function apiFetch<T>(
  path: string,
  init?: { method?: string; body?: string | object }
): Promise<T> {

  const method = (init?.method || "GET").toLowerCase() as HttpMethod;
  const data = init?.body ? (typeof init.body === "string" ? JSON.parse(init.body) : init.body) : undefined;

  const response = await apiClient.request<ApiResponse<T>>({
    url: path,
    method,
    data,
  });

  return response.data.data as T;
}
