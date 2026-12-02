import 'dotenv/config';

const DEFAULT_POKEAPI_BASE = 'https://pokeapi.co/api/v2';

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const config = {
  port: parsePositiveInteger(process.env.PORT, 4000),
  pokeApiBaseUrl: (process.env.POKEAPI_BASE_URL ?? DEFAULT_POKEAPI_BASE).replace(/\/+$/, ''),
  requestTimeoutMs: 12_000,
  indexTtlMs: 30 * 60 * 1000,
  detailTtlMs: 24 * 60 * 60 * 1000,
} as const;
