import axios, { AxiosError } from "axios";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export const API_ORIGIN = API_BASE_URL.replace(/\/api$/i, "");

/** Shared axios instance — sends the Better Auth session cookie with every request. */
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

interface ErrorBody {
  success?: boolean;
  message?: string;
  errors?: Array<{ message?: string; field?: string }> | Record<string, string | string[]>;
}

/** Extracts a human friendly message from an axios / network / unknown error. */
export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ErrorBody>;
    const rawData: unknown = axiosError.response?.data;
    if (typeof rawData === "string" && rawData.trim()) return rawData;
    const data = rawData as ErrorBody | undefined;
    if (data && typeof data === "object") {
      if (typeof data.message === "string" && data.message.trim()) return data.message;
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        const first = data.errors[0];
        if (first && typeof first === "object" && typeof first.message === "string") return first.message;
        if (typeof first === "string") return first;
      }
    }
    if (axiosError.code === "ERR_NETWORK" || !axiosError.response) {
      return "Cannot reach the PixelMart API. Please make sure the backend server is running.";
    }
    if (axiosError.response?.status === 401) return "Please sign in to continue.";
    if (axiosError.response?.status === 403) return data?.message || "You do not have permission to do that.";
    if (axiosError.response?.status === 404) return data?.message || "The requested resource was not found.";
    if (axiosError.response?.status === 429) return "Too many requests. Please slow down and try again shortly.";
    if (axiosError.response?.status && axiosError.response.status >= 500) {
      return "The server ran into a problem. Please try again in a moment.";
    }
    return axiosError.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
