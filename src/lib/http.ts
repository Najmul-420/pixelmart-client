import { api } from "./axios";
import type { ApiEnvelope } from "./types";

type QueryParams = Record<string, string | number | boolean | undefined | null>;

/** GET a PixelMart endpoint and unwrap the `{ success, data, meta }` envelope. */
export async function apiGet<T>(url: string, params?: QueryParams): Promise<T> {
  const res = await api.get<ApiEnvelope<T>>(url, { params });
  return res.data.data;
}

/** GET a paginated endpoint, returning both `data` and the typed `meta` block. */
export async function apiGetWithMeta<T, M>(url: string, params?: QueryParams): Promise<{ data: T; meta: M }> {
  const res = await api.get<ApiEnvelope<T>>(url, { params });
  return { data: res.data.data, meta: res.data.meta as M };
}

export type { QueryParams };
