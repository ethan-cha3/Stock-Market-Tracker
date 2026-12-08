import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { StockProvider, useStock } from "./StockContext";
import * as api from "../services/api";
import { quote } from "../test/utils";

vi.mock("../services/api");

const wrapper = ({ children }: { children: ReactNode }) => (
  <StockProvider>{children}</StockProvider>
);

describe("StockContext", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(api.getStockList).mockResolvedValue(["AAPL", "TSLA"]);
    vi.mocked(api.getStockInfo).mockImplementation(async (symbol) =>
      symbol === "AAPL" ? quote(150, 2) : quote(200, -5)
    );
    vi.mocked(api.addStockAPI).mockResolvedValue({});
    vi.mocked(api.deleteStockAPI).mockResolvedValue({});
  });

  it("throws when useStock is used outside a StockProvider", () => {
    expect(() => renderHook(() => useStock())).toThrow(
      "useStock must be used within a StockProvider"
    );
  });

  it("loads the watchlist and its prices on mount", async () => {
    const { result } = renderHook(() => useStock(), { wrapper });

    await waitFor(() => expect(result.current.stocks).toEqual(["AAPL", "TSLA"]));
    expect(api.getStockList).toHaveBeenCalledWith("admin");

    await waitFor(() =>
      expect(result.current.stockPrices.AAPL?.currentPrice).toBe(150)
    );
    expect(result.current.stockPrices.AAPL.priceChange).toBe(2);
    expect(result.current.stockPrices.TSLA.currentPrice).toBe(200);
  });

  it("adds a stock through the API and updates state", async () => {
    const { result } = renderHook(() => useStock(), { wrapper });
    await waitFor(() => expect(result.current.stocks).toHaveLength(2));

    await act(async () => {
      await result.current.addStock("NVDA");
    });

    expect(api.addStockAPI).toHaveBeenCalledWith("admin", "NVDA");
    expect(result.current.stocks).toEqual(["AAPL", "TSLA", "NVDA"]);
  });

  it("removes a stock through the API and updates state", async () => {
    const { result } = renderHook(() => useStock(), { wrapper });
    await waitFor(() => expect(result.current.stocks).toHaveLength(2));

    await act(async () => {
      await result.current.removeStock("AAPL");
    });

    expect(api.deleteStockAPI).toHaveBeenCalledWith("admin", "AAPL");
    expect(result.current.stocks).toEqual(["TSLA"]);
  });

  it("leaves state unchanged when adding a stock fails", async () => {
    vi.mocked(api.addStockAPI).mockRejectedValue(new Error("nope"));
    const { result } = renderHook(() => useStock(), { wrapper });
    await waitFor(() => expect(result.current.stocks).toHaveLength(2));

    await act(async () => {
      await result.current.addStock("NVDA");
    });

    expect(result.current.stocks).toEqual(["AAPL", "TSLA"]);
  });

  it("keeps an empty watchlist when loading it fails", async () => {
    vi.mocked(api.getStockList).mockRejectedValue(new Error("down"));
    const { result } = renderHook(() => useStock(), { wrapper });

    await waitFor(() => expect(console.error).toHaveBeenCalled());
    expect(result.current.stocks).toEqual([]);
  });
});
