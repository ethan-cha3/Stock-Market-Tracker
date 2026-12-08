const INVOKE_URL = import.meta.env.VITE_API_INVOKE_URL;

// Fetches JSON and throws on non-2xx responses so callers' try/catch handles failures.
const fetchJSON = async (path: string, init?: RequestInit) => {
  const response = await fetch(`${INVOKE_URL}${path}`, init);
  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `Request to ${path} failed with ${response.status}: ${errorBody}`
    );
  }
  return response.json();
};

const sendJSON = (path: string, method: string, body: unknown) =>
  fetchJSON(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const searchStocks = async (query: string) => {
  const data = await fetchJSON(`/search?query=${encodeURIComponent(query)}`);
  return Array.isArray(data?.result) ? data.result : [];
};

export const getStockInfo = (symbol: string) =>
  fetchJSON(`/get?symbol=${encodeURIComponent(symbol)}`);

export const getStockList = async (username: string): Promise<string[]> => {
  const data = await fetchJSON(
    `/getstocklist?username=${encodeURIComponent(username)}`
  );
  if (!Array.isArray(data)) {
    throw new Error("Unexpected stock list response");
  }
  return data;
};

export const addStockAPI = (username: string, symbol: string) =>
  sendJSON("/addstock", "POST", { username, symbol });

export const deleteStockAPI = (username: string, symbol: string) =>
  sendJSON("/deletestock", "DELETE", { username, symbol });

export const getCompanyProfile = (symbol: string) =>
  fetchJSON(`/getcompanyprofile?symbol=${encodeURIComponent(symbol)}`);
