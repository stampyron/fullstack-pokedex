import { config } from '../config.js';
import {
  filterPokemonIndex,
  transformPokeApiDetail,
  type PokemonIndexEntry,
  type PokemonSummary,
  type RawPokeApiDetail,
} from '../lib/pokemon.js';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

interface PokemonPage {
  pokemons: PokemonSummary[];
  totalCount: number;
  hasMore: boolean;
}

const detailCache = new Map<string, CacheEntry<PokemonSummary>>();
let indexCache: CacheEntry<{ entries: PokemonIndexEntry[]; count: number }> | null = null;

function getCachedDetail(key: string): PokemonSummary | null {
  const cached = detailCache.get(key);
  if (!cached) {
    return null;
  }
  if (cached.expiresAt <= Date.now()) {
    detailCache.delete(key);
    return null;
  }
  return cached.value;
}

function setCachedDetail(key: string, value: PokemonSummary): void {
  detailCache.set(key, { value, expiresAt: Date.now() + config.detailTtlMs });
}

async function fetchJson<T>(url: string, timeoutMs = config.requestTimeoutMs): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Upstream PokeAPI returned HTTP ${response.status} for ${url}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function getFullPokemonIndex(): Promise<{ entries: PokemonIndexEntry[]; count: number }> {
  if (indexCache && indexCache.expiresAt > Date.now()) {
    return indexCache.value;
  }

  const data = await fetchJson<{ count: number; results: PokemonIndexEntry[] }>(
    `${config.pokeApiBaseUrl}/pokemon?limit=1500&offset=0`,
  );

  const value = {
    entries: data.results ?? [],
    count: data.count ?? data.results?.length ?? 0,
  };

  indexCache = { value, expiresAt: Date.now() + config.indexTtlMs };
  return value;
}

async function getPokemonDetail(entry: PokemonIndexEntry): Promise<PokemonSummary> {
  const cacheKey = entry.name.toLowerCase();
  const cached = getCachedDetail(cacheKey);
  if (cached) {
    return cached;
  }

  const raw = await fetchJson<RawPokeApiDetail>(entry.url);
  const transformed = transformPokeApiDetail(raw);
  setCachedDetail(cacheKey, transformed);
  return transformed;
}

async function getPokemonDetails(
  entries: PokemonIndexEntry[],
  concurrency = 6,
): Promise<PokemonSummary[]> {
  const results: PokemonSummary[] = new Array(entries.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < entries.length) {
      const index = cursor++;
      results[index] = await getPokemonDetail(entries[index]);
    }
  }

  const workerCount = Math.min(concurrency, entries.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

export async function getPokemonPage(
  page: number,
  limit: number,
  searchQuery: string,
): Promise<PokemonPage> {
  const offset = (page - 1) * limit;
  let pageEntries: PokemonIndexEntry[] = [];
  let totalCount = 0;

  if (searchQuery.length > 0) {
    const fullIndex = await getFullPokemonIndex();
    const filtered = filterPokemonIndex(fullIndex.entries, searchQuery);
    totalCount = filtered.length;
    pageEntries = filtered.slice(offset, offset + limit);
  } else {
    const listPayload = await fetchJson<{ count: number; results: PokemonIndexEntry[] }>(
      `${config.pokeApiBaseUrl}/pokemon?limit=${limit}&offset=${offset}`,
    );
    totalCount = listPayload.count ?? 0;
    pageEntries = listPayload.results ?? [];
  }

  const pokemons = await getPokemonDetails(pageEntries);
  return {
    pokemons,
    totalCount,
    hasMore: offset + pokemons.length < totalCount,
  };
}
