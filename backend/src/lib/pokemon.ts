export interface PokemonSummary {
  id: number;
  name: string;
  image: string;
  types: string[];
  height: number;
  weight: number;
}

export interface PokemonIndexEntry {
  name: string;
  url: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface RawPokeApiDetail {
  id?: number;
  name?: string;
  height?: number;
  weight?: number;
  sprites?: {
    front_default?: string | null;
    other?: {
      'official-artwork'?: {
        front_default?: string | null;
      };
      home?: {
        front_default?: string | null;
      };
    };
  };
  types?: Array<{
    slot?: number;
    type?: {
      name?: string;
    };
  }>;
}

export function calculateOffset(rawPage: unknown, rawLimit: unknown): PaginationParams {
  const parsedPage = Number(rawPage);
  const parsedLimit = Number(rawLimit);

  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit >= 1
      ? Math.min(Math.floor(parsedLimit), 100)
      : 18;

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
}

export function extractPokemonIdFromUrl(url: string): number {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);
  if (!match) {
    return 0;
  }
  const id = Number(match[1]);
  return Number.isFinite(id) ? id : 0;
}

export function transformPokeApiDetail(raw: RawPokeApiDetail): PokemonSummary {
  const id = typeof raw.id === 'number' ? raw.id : 0;
  const name = typeof raw.name === 'string' ? raw.name : 'unknown';

  const officialArtwork = raw.sprites?.other?.['official-artwork']?.front_default;
  const homeArtwork = raw.sprites?.other?.home?.front_default;
  const defaultSprite = raw.sprites?.front_default;

  const image = officialArtwork || defaultSprite || homeArtwork || '';

  const types = Array.isArray(raw.types)
    ? raw.types
        .slice()
        .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
        .map((entry) => entry.type?.name)
        .filter((typeName): typeName is string => Boolean(typeName))
    : [];

  return {
    id,
    name,
    image,
    types,
    height: typeof raw.height === 'number' ? raw.height : 0,
    weight: typeof raw.weight === 'number' ? raw.weight : 0,
  };
}

export function filterPokemonIndex(
  entries: PokemonIndexEntry[],
  rawQuery: string,
): PokemonIndexEntry[] {
  const normalized = rawQuery.trim().toLowerCase().replace(/^#/, '');
  if (!normalized) {
    return entries;
  }

  return entries.filter((entry) => {
    if (entry.name.toLowerCase().includes(normalized)) {
      return true;
    }
    const id = extractPokemonIdFromUrl(entry.url);
    return id > 0 && String(id) === normalized;
  });
}
