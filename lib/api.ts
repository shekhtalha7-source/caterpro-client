
const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; // UPDATED
  body?: unknown;
  token?: string; // পুরোনো Bearer JWT support আপাতত থাকবে
}

export const apiRequest = async <T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> => {
  if (!API_URL) {
    throw new Error("Backend API URL is missing");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: options.method || "GET",

    // UPDATED: Custom JWT HttpOnly cookie পাঠাবে
    credentials: "include",

    
headers: {
  ...(options.body !== undefined
    ? { "Content-Type": "application/json" }
    : {}),
  ...(options.token
    ? { Authorization: `Bearer ${options.token}` }
    : {}),
},
    // UPDATED: false, 0, null থাকলেও body পাঠানো যাবে
    body:
      options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong");
  }

  return result.data as T;
};
