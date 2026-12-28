
const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
}

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export const apiRequest = async <T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> => {
  if (!API_URL) {
    throw new Error("Backend API URL is missing");
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method: options.method || "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
        ...(options.token
          ? { Authorization: `Bearer ${options.token}` }
          : {}),
      },
      body:
        options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
    });
  } catch (error) {
    console.error("API network error:", error);

    throw new Error(
      "Cannot connect to the backend. Please check the server and try again."
    );
  }

  const responseText = await response.text();

  let result: ApiResponse<T>;

  try {
    result = responseText
      ? (JSON.parse(responseText) as ApiResponse<T>)
      : {};
  } catch {
    console.error("Invalid API response:", responseText);

    throw new Error(
      `Backend returned an invalid response (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed (HTTP ${response.status})`
    );
  }

  if (result.data === undefined) {
    throw new Error(result.message || "Backend returned no data");
  }

  return result.data;
};
