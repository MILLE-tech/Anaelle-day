"use client";

export const tokenKey = (slug: string) => `pc_token_${slug}`;

export function getToken(slug: string): string | null {
  try {
    return localStorage.getItem(tokenKey(slug));
  } catch {
    return null;
  }
}
export function setToken(slug: string, token: string) {
  try {
    localStorage.setItem(tokenKey(slug), token);
  } catch {
    /* ignore */
  }
}

export async function api<T>(url: string, init?: RequestInit & { token?: string | null }): Promise<T> {
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string>) };
  if (init?.token) headers["x-edit-token"] = init.token;
  if (init?.body && typeof init.body === "string") headers["Content-Type"] = "application/json";
  const res = await fetch(url, { ...init, headers, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((data as { error?: string }).error ?? "Erreur") as Error & { status: number; data: unknown };
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export const DAYS_FR_MONTH = "décembre";
export const ordinal = (n: number) => (n === 1 ? "1er" : String(n));
