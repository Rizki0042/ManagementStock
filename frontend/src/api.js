const API_URL = "http://localhost:3000/api";

async function apiFetch(
  endpoint,
  options = {},
  token = null,
  onUnauthorized = null,
) {
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
    if (response.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return response;

  } catch (error) {
    throw new Error("Tidak dapat terhubung ke server", { cause: error });
  }
}

export default apiFetch;
