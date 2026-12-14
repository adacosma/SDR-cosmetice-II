const API_BASE_URL = import.meta.env.VITE_API_URL;

export function getToken() {
  return localStorage.getItem("skinmatch_token");
}

export async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem("skinmatch_token");

    const response = await fetch(`${API_BASE_URL}${url}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Request failed.");
    }

    return response.json();
}
