import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./Home";
import CompanyProfile from "./CompanyProfile";
import * as api from "../services/api";
import { quote, renderWithProviders } from "../test/utils";

vi.mock("../services/api");

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(api.getStockList).mockResolvedValue([]);
  vi.mocked(api.getStockInfo).mockResolvedValue(quote(100));
});

describe("Home", () => {
  it("searches for stocks and lists the results", async () => {
    vi.mocked(api.searchStocks).mockResolvedValue([
      {
        symbol: "AAPL",
        displaySymbol: "AAPL",
        description: "APPLE INC",
        type: "Common Stock",
      },
    ]);
    renderWithProviders(<Home />);

    await userEvent.type(screen.getByPlaceholderText("Search for stocks..."), "apple");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(api.searchStocks).toHaveBeenCalledWith("apple");
    expect(await screen.findByText("APPLE INC")).toBeInTheDocument();
  });

  it("does not search when the query is blank", async () => {
    renderWithProviders(<Home />);

    await userEvent.type(screen.getByPlaceholderText("Search for stocks..."), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(api.searchStocks).not.toHaveBeenCalled();
  });

  it("shows no results when the search request fails", async () => {
    vi.mocked(api.searchStocks).mockRejectedValue(new Error("down"));
    renderWithProviders(<Home />);

    await userEvent.type(screen.getByPlaceholderText("Search for stocks..."), "apple");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("No Results")).toBeInTheDocument();
    expect(console.error).toHaveBeenCalled();
  });
});

describe("CompanyProfile", () => {
  it("loads and displays the profile for the symbol in the URL", async () => {
    vi.mocked(api.getCompanyProfile).mockResolvedValue({
      country: "US",
      currency: "USD",
      exchange: "NASDAQ NMS - GLOBAL MARKET",
      finnhubIndustry: "Technology",
      ipo: "1980-12-12",
      logo: "https://example.com/aapl.png",
      marketCapitalization: 3000000,
      name: "Apple Inc",
      phone: "14089961010",
      shareOutstanding: 15000,
      ticker: "AAPL",
      weburl: "https://www.apple.com/",
    });

    renderWithProviders(<CompanyProfile />, {
      route: "/companyprofile/AAPL",
      path: "/companyprofile/:stockSymbol",
    });

    expect(
      await screen.findByRole("heading", { name: "Apple Inc" })
    ).toBeInTheDocument();
    expect(api.getCompanyProfile).toHaveBeenCalledWith("AAPL");
    expect(screen.getByText("Technology")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://example.com/aapl.png"
    );
    expect(screen.getByRole("link", { name: "https://www.apple.com/" })).toHaveAttribute(
      "target",
      "_blank"
    );
  });
});
