/** Thin fetch wrapper that parses JSON and throws on non-2xx with the API message. */
export async function apiFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export const queryKeys = {
  me: ["me"] as const,
  employees: ["employees"] as const,
  settings: ["settings"] as const,
  calendar: (monthKey: string) => ["calendar", monthKey] as const,
};
