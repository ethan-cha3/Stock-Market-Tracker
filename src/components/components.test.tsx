import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NavBar from "./NavBar";
import StockList from "./StockList";
import DeepStockList from "./DeepStockList";
import SearchList from "./SearchList";
import * as api from "../services/api";
import { quote, renderWithProviders } from "../test/utils";

vi.mock("../services/api");

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(api.getStockList).mockResolvedValue(["AAPL", "TSLA"]);
  vi.mocked(api.getStockInfo).mockImplementation(async (symbol) =>
    symbol === "AAPL" ? quote(150.456, 2) : quote(200, -5)
  );
  vi.mocked(api.addStockAPI).mockResolvedValue({});
  vi.mocked(api.deleteStockAPI).mockResolvedValue({});
});

describe("NavBar", () => {
  it("links to the home and watchlist pages", () => {
    renderWithProviders(<NavBar />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Watch List" })).toHaveAttribute(
      "href",
      "/watchlist"
    );
  });
});

describe("StockList", () => {
  it("shows each stock with a formatted price and change color", async () => {
    renderWithProviders(<StockList />);

    expect(await screen.findByText("$150.46")).toHaveClass("stock-price-pos");
    expect(await screen.findByText("$200.00")).toHaveClass("stock-price-neg");
    expect(screen.getByRole("link", { name: "AAPL" })).toHaveAttribute(
      "href",
      "/companyprofile/AAPL"
    );
  });

  it("removes a stock when its delete button is clicked", async () => {
    renderWithProviders(<StockList />);
    const row = (await screen.findByRole("link", { name: "AAPL" })).closest(
      ".stock-list-item"
    ) as HTMLElement;

    await userEvent.click(within(row).getByRole("button", { name: "X" }));

    expect(api.deleteStockAPI).toHaveBeenCalledWith("admin", "AAPL");
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "AAPL" })).not.toBeInTheDocument()
    );
    expect(screen.getByRole("link", { name: "TSLA" })).toBeInTheDocument();
  });
});

describe("DeepStockList", () => {
  it("renders the header row and quote details for each stock", async () => {
    renderWithProviders(<DeepStockList />);

    expect(screen.getByText("Previous Close")).toBeInTheDocument();
    const row = (await screen.findByRole("link", { name: "TSLA" })).closest(
      ".deep-stock-list-item"
    ) as HTMLElement;
    await waitFor(() => expect(within(row).getByText("$200")).toBeInTheDocument());
    expect(within(row).getByText("$-5")).toBeInTheDocument();
  });
});

describe("SearchList", () => {
  it("shows a message when there are no results", () => {
    renderWithProviders(<SearchList items={[]} />);
    expect(screen.getByText("No Results")).toBeInTheDocument();
  });

  it("adds a search result to the watchlist", async () => {
    renderWithProviders(
      <SearchList
        items={[
          {
            symbol: "NVDA",
            displaySymbol: "NVDA",
            description: "NVIDIA CORP",
            type: "Common Stock",
          },
        ]}
      />
    );

    expect(screen.getByText("NVIDIA CORP")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "+" }));
    expect(api.addStockAPI).toHaveBeenCalledWith("admin", "NVDA");
  });
});
