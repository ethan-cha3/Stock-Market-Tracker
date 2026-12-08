import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { StockProvider } from "../contexts/StockContext";

// Builds a Finnhub-style quote response.
export const quote = (c: number, d = 0) => ({
  c,
  d,
  dp: d === 0 ? 0 : (d / (c - d)) * 100,
  h: c + 1,
  l: c - 1,
  o: c - d,
  pc: c - d,
});

// Renders UI inside the router and stock context the app normally provides.
export const renderWithProviders = (
  ui: ReactElement,
  { route = "/", path = "*" }: { route?: string; path?: string } = {}
) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <StockProvider>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </StockProvider>
    </MemoryRouter>
  );
