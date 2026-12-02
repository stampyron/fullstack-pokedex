# Fullstack Pokédex

A full-stack Pokédex with a Next.js frontend and a Node.js/Express API. The API aggregates and caches Pokémon data from [PokeAPI](https://pokeapi.co/), and the frontend provides live search, infinite scrolling, and a detailed species view.

## Features

- Responsive Pokémon card grid with official artwork
- Debounced live search by name or Pokédex number
- Infinite scroll with an explicit "Load More" fallback
- Detail modal with types, height, and weight
- Server-side pagination, filtering, and request caching
- Next.js proxy from `/api/*` to the Express backend, avoiding browser CORS
- API and TypeScript unit tests

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Lucide |
| Backend | Node.js, Express 4, TypeScript, tsx |
| Data source | [PokeAPI](https://pokeapi.co/docs/v2) |
| Testing | Node.js built-in test runner |

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── lib/           Pokémon types, transforms, pagination helpers
│   │   ├── services/      PokeAPI fetching and caching
│   │   ├── app.ts         Express app and routes
│   │   ├── config.ts      Environment configuration
│   │   └── server.ts      HTTP server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/           Next.js App Router pages and styles
│   │   ├── components/    Pokédex UI components
│   │   └── lib/           Frontend types and formatting helpers
│   ├── .env.example
│   └── package.json
├── package.json          npm workspace root and shared scripts
├── package-lock.json     Single lockfile for both workspaces
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer

No database or external API key is required.

## Setup

This repository is an npm workspace. Install all dependencies from the repository root:

```bash
npm install
```

Create the backend and frontend environment files:

```bash
# macOS / Linux
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Windows PowerShell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

Start the API and the Next.js app together:

```bash
npm run dev
```

The backend runs at <http://localhost:4000> and the frontend at <http://localhost:3000>. Next.js proxies `/api/*` requests to `BACKEND_URL`.

To run a single app instead, use `npm run dev:backend` or `npm run dev:frontend`.

## Environment Variables

### Backend

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | Port the Express server listens on |
| `POKEAPI_BASE_URL` | `https://pokeapi.co/api/v2` | Upstream PokeAPI base URL |

### Frontend

| Variable | Default | Description |
| --- | --- | --- |
| `BACKEND_URL` | `http://127.0.0.1:4000` | Express API origin used by the Next.js rewrite proxy |

`BACKEND_URL` is read by `next.config.ts` and is not exposed to the browser.

## Scripts

Run these from the repository root.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API and frontend development servers together |
| `npm run dev:backend` | Start only the API with file watching |
| `npm run dev:frontend` | Start only the Next.js development server |
| `npm run build` | Build the backend and frontend for production |
| `npm start` | Start both production servers (requires `npm run build` first) |
| `npm run lint` | Type-check the backend and run ESLint on the frontend |
| `npm run typecheck` | Run the TypeScript compiler for both workspaces |
| `npm test` | Run the backend unit tests |

Workspace scripts can also be run individually with npm's `-w` flag:

```bash
npm run dev -w backend
npm run dev -w frontend
npm test -w backend
```

## API Documentation

### Base URL

```text
http://localhost:4000
```

When using the frontend, the same routes are available at `http://localhost:3000/api/*` through the Next.js proxy.

### `GET /api/health`

Checks whether the API is running.

**Response — `200 OK`**

```json
{
  "ok": true
}
```

### `GET /api/pokemons`

Returns a page of Pokémon summaries.

#### Query parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | integer | `1` | Page number, starting at 1 |
| `limit` | integer | `18` | Results per page; maximum `100` |
| `search` | string | — | Case-insensitive name or Pokédex number filter |

#### Response headers

| Header | Description |
| --- | --- |
| `X-Total-Count` | Total number of matching Pokémon |
| `X-Page` | Current page number |
| `X-Limit` | Page size |
| `X-Has-More` | `true` when another page is available |

#### Example request

```bash
curl "http://localhost:4000/api/pokemons?page=1&limit=2"
```

#### Example response — `200 OK`

```json
[
  {
    "id": 1,
    "name": "bulbasaur",
    "image": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png",
    "types": ["grass", "poison"],
    "height": 7,
    "weight": 69
  },
  {
    "id": 2,
    "name": "ivysaur",
    "image": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/2.png",
    "types": ["grass", "poison"],
    "height": 10,
    "weight": 130
  }
]
```

#### Example search

```bash
curl "http://localhost:4000/api/pokemons?page=1&limit=2&search=pika"
```

Search matches names containing the query and also accepts Pokédex numbers, with or without `#`:

```bash
curl "http://localhost:4000/api/pokemons?page=1&limit=2&search=%2325"
```

#### Errors

| Status | When | Body |
| --- | --- | --- |
| `502 Bad Gateway` | PokeAPI is unavailable or returns an error | `{ "error": "Failed to aggregate Pokémon data from PokeAPI. Please try again." }` |
| `404 Not Found` | Unknown API route | `{ "error": "Not found" }` |
| `500 Internal Server Error` | Unexpected server failure | `{ "error": "Internal server error" }` |

## Production

From the repository root:

```bash
npm install
npm run build
npm start
```

`npm start` runs the compiled API and the Next.js production server together. Set `BACKEND_URL` to the deployed API origin before building or starting the frontend.

## Testing

From the repository root:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Data Source

Pokémon data and artwork are provided by [PokeAPI](https://pokeapi.co/). The backend caches the full Pokémon index for 30 minutes and individual detail responses for 24 hours.
