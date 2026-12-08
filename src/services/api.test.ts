import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addStockAPI,
  deleteStockAPI,
  getCompanyProfile,
  getStockInfo,
  getStockList,
  searchStocks,
} from "./api";

const BASE = "https://api.test";

const mockFetch = (body: unknown, status = 200) => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status })
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("api service", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("searchStocks encodes the query and returns the result array", async () => {
    const results = [{ symbol: "AAPL", displaySymbol: "AAPL" }];
    const fetchMock = mockFetch({ count: 1, result: results });

    await expect(searchStocks("apple & co")).resolves.toEqual(results);
    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/search?query=apple%20%26%20co`,
      undefined
    );
  });

  it("searchStocks returns an empty array when result is missing", async () => {
    mockFetch({});
    await expect(searchStocks("x")).resolves.toEqual([]);
  });

  it("getStockInfo requests the quote for a symbol", async () => {
    const fetchMock = mockFetch({ c: 100 });
    await expect(getStockInfo("MSFT")).resolves.toEqual({ c: 100 });
    expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/get?symbol=MSFT`);
  });

  it("getCompanyProfile requests the profile for a symbol", async () => {
    const fetchMock = mockFetch({ name: "Apple Inc" });
    await expect(getCompanyProfile("AAPL")).resolves.toEqual({
      name: "Apple Inc",
    });
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${BASE}/getcompanyprofile?symbol=AAPL`
    );
  });

  it("getStockList returns the user's symbols", async () => {
    const fetchMock = mockFetch(["AAPL", "TSLA"]);
    await expect(getStockList("admin")).resolves.toEqual(["AAPL", "TSLA"]);
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${BASE}/getstocklist?username=admin`
    );
  });

  it("getStockList rejects a response that is not an array", async () => {
    mockFetch({ message: "Internal server error" });
    await expect(getStockList("admin")).rejects.toThrow(
      "Unexpected stock list response"
    );
  });

  it("addStockAPI sends a POST with username and symbol", async () => {
    const fetchMock = mockFetch({ ok: true });
    await addStockAPI("admin", "NVDA");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${BASE}/addstock`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ username: "admin", symbol: "NVDA" });
  });

  it("deleteStockAPI sends a DELETE with username and symbol", async () => {
    const fetchMock = mockFetch({ ok: true });
    await deleteStockAPI("admin", "NVDA");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${BASE}/deletestock`);
    expect(init.method).toBe("DELETE");
    expect(JSON.parse(init.body)).toEqual({ username: "admin", symbol: "NVDA" });
  });

  it.each([
    ["searchStocks", () => searchStocks("x")],
    ["getStockInfo", () => getStockInfo("X")],
    ["getStockList", () => getStockList("admin")],
    ["addStockAPI", () => addStockAPI("admin", "X")],
    ["deleteStockAPI", () => deleteStockAPI("admin", "X")],
    ["getCompanyProfile", () => getCompanyProfile("X")],
  ])("%s throws on a non-2xx response", async (_name, call) => {
    mockFetch({ message: "boom" }, 500);
    await expect(call()).rejects.toThrow(/failed with 500/);
  });
});
