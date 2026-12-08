# Stock Market Tracker

A web app for building a stock watchlist and checking live quotes and company profiles. The frontend is built with React, TypeScript and Vite. It talks to a Python REST API on AWS that fetches market data from [Finnhub](https://finnhub.io/).

> **Note:** This repository contains only the frontend. The backend API is deployed separately on AWS and is not part of this repo.

## Features

- **Stock search:** look up stocks by ticker or company name and add them to your watchlist in one click.
- **Watchlist sidebar:** see every saved stock's current price, colored green or red by the day's change.
- **Detailed watchlist:** a table of current price, change, percent change, day high and low, open and previous close.
- **Company profiles:** logo, exchange, industry, IPO date, market cap, shares outstanding and website for each stock.
- **Saved watchlist:** your list is stored on the backend, so it's still there when you come back.

## Tech Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React 19, TypeScript, Vite 6                    |
| Routing  | React Router 7                                  |
| Styling  | Bootstrap 5, custom CSS                         |
| Backend  | Python REST API on AWS (separate repository)    |
| Data     | Finnhub stock market API                        |
| Tooling  | ESLint, TypeScript compiler                     |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm (comes with Node.js)
- The base URL of a running deployment of the backend API (see [API Reference](#api-reference))

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/ethan-cha3/Stock-Market-Tracker.git
   cd Stock-Market-Tracker
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your environment file from the template:

   ```bash
   cp .env.example .env
   ```

4. Open `.env` and set the API base URL:

   ```env
   VITE_API_INVOKE_URL=https://your-api-id.execute-api.your-region.amazonaws.com/your-stage
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

   The app runs at [http://localhost:5173](http://localhost:5173).

## Available Scripts

| Command           | Description                                          |
| ----------------- | ---------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server with hot module reloading  |
| `npm run build`   | Type-check and build a production bundle in `dist/`  |
| `npm run preview` | Serve the production build locally                   |
| `npm run lint`    | Run ESLint across the project                        |
| `npm test`        | Run the test suite once (used in CI)                 |
| `npm run test:watch` | Run tests in watch mode during development        |

## Environment Variables

| Variable              | Required | Description                         |
| --------------------- | -------- | ----------------------------------- |
| `VITE_API_INVOKE_URL` | Yes      | Base URL of the backend REST API    |

> Vite builds every `VITE_`-prefixed variable into the client bundle, so these values are visible to anyone using the app. Don't put secrets such as API keys in them. Keep secrets on the backend.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── NavBar.tsx         # Top navigation bar
│   ├── SearchList.tsx     # Search results with "add to watchlist" buttons
│   ├── StockList.tsx      # Compact watchlist (Home page sidebar)
│   └── DeepStockList.tsx  # Detailed watchlist table
├── contexts/
│   └── StockContext.tsx   # Shared state for watchlist symbols and prices
├── pages/               # Route-level views
│   ├── Home.tsx           # Search + compact watchlist
│   ├── WatchList.tsx      # Detailed watchlist
│   └── CompanyProfile.tsx # Profile for a single stock
├── services/
│   └── api.ts             # Calls to the backend API
├── css/                 # Stylesheets for each component and page
├── App.tsx              # Route definitions
└── main.tsx             # Application entry point
```

## Routes

| Path                              | Page                              |
| --------------------------------- | --------------------------------- |
| `/`                               | Home: stock search and watchlist  |
| `/watchlist`                      | Detailed watchlist table          |
| `/companyprofile/:stockSymbol`    | Company profile for a stock       |

## API Reference

The frontend expects the backend to provide these endpoints under `VITE_API_INVOKE_URL`:

| Method   | Endpoint                             | Description                                 |
| -------- | ------------------------------------ | ------------------------------------------- |
| `GET`    | `/search?query={text}`               | Search stocks; returns `{ result: [...] }`  |
| `GET`    | `/get?symbol={symbol}`               | Get a real-time quote for a stock           |
| `GET`    | `/getcompanyprofile?symbol={symbol}` | Get a company's profile                     |
| `GET`    | `/getstocklist?username={username}`  | Get a user's watchlist as an array of symbols |
| `POST`   | `/addstock`                          | Add a symbol; body `{ username, symbol }`   |
| `DELETE` | `/deletestock`                       | Remove a symbol; body `{ username, symbol }`|

Quotes and profiles are returned in Finnhub's [quote](https://finnhub.io/docs/api/quote) and [company profile](https://finnhub.io/docs/api/company-profile2) formats.

## Roadmap

- [ ] User authentication with a separate watchlist per user (right now everyone shares one watchlist)
- [ ] Automatic price refresh
- [ ] Loading and error states in the UI
- [ ] Historical price charts on company profile pages
- [ ] End-to-end tests

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Add your feature"`.
4. Push the branch: `git push origin feature/your-feature`.
5. Open a pull request.

Run `npm run lint` and `npm run build` before you submit, and make sure both pass.

## Acknowledgments

- Market data from [Finnhub](https://finnhub.io/)
- Built with [Vite](https://vite.dev/) and [React](https://react.dev/)
