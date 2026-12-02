'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { PokemonCard } from '@/components/PokemonCard';
import { PokemonDetailModal } from '@/components/PokemonDetailModal';
import { SearchBar } from '@/components/SearchBar';
import { StaticSidePanel } from '@/components/StaticSidePanel';
import { TopBanners } from '@/components/TopBanners';
import type { PokemonSummary } from '@/lib/pokemon';

const PAGE_LIMIT = 18;

export function PokemonExplorer() {
  const [pokemons, setPokemons] = useState<PokemonSummary[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState<number | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonSummary | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef(0);

  const fetchPokemonPage = useCallback(
    async (targetPage: number, query: string, mode: 'replace' | 'append') => {
      const sequence = ++requestSeqRef.current;

      if (mode === 'replace') {
        setIsInitialLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setErrorMessage(null);

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: String(PAGE_LIMIT),
        });
        if (query.trim().length > 0) {
          params.set('search', query.trim());
        }

        const response = await fetch(`/api/pokemons?${params.toString()}`);
        if (!response.ok) {
          throw new Error(`API returned status ${response.status}`);
        }

        const data = (await response.json()) as PokemonSummary[];
        if (sequence !== requestSeqRef.current) {
          return;
        }

        const totalHeader = response.headers.get('X-Total-Count');
        const hasMoreHeader = response.headers.get('X-Has-More');

        const parsedTotal = totalHeader ? Number(totalHeader) : null;
        if (parsedTotal !== null && Number.isFinite(parsedTotal)) {
          setTotalCount(parsedTotal);
        }

        const nextHasMore =
          hasMoreHeader !== null
            ? hasMoreHeader === 'true'
            : data.length === PAGE_LIMIT;

        setPokemons((previous) => {
          if (mode === 'replace') {
            return data;
          }
          const seen = new Set(previous.map((pokemon) => pokemon.name));
          const uniqueNext = data.filter((pokemon) => !seen.has(pokemon.name));
          return [...previous, ...uniqueNext];
        });
        setPage(targetPage);
        setHasMore(nextHasMore);
      } catch {
        if (sequence !== requestSeqRef.current) {
          return;
        }
        setErrorMessage('Unable to load Pokémon data right now. Please try again.');
      } finally {
        if (sequence === requestSeqRef.current) {
          setIsInitialLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchPokemonPage(1, activeQuery, 'replace');
    }, 0);

    return () => window.clearTimeout(timer);
  }, [activeQuery, fetchPokemonPage]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === activeQuery) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveQuery(trimmed);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput, activeQuery]);

  const handleLoadMore = useCallback(() => {
    if (isInitialLoading || isLoadingMore || !hasMore || errorMessage) {
      return;
    }
    void fetchPokemonPage(page + 1, activeQuery, 'append');
  }, [
    isInitialLoading,
    isLoadingMore,
    hasMore,
    errorMessage,
    fetchPokemonPage,
    page,
    activeQuery,
  ]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          handleLoadMore();
        }
      },
      { rootMargin: '80px 0px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [handleLoadMore]);

  const handleSearchSubmit = (query: string) => {
    setActiveQuery(query.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveQuery('');
  };

  const handleRetry = () => {
    if (pokemons.length === 0) {
      void fetchPokemonPage(1, activeQuery, 'replace');
    } else {
      void fetchPokemonPage(page + 1, activeQuery, 'append');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-clip">
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5">
        <TopBanners />

        <section
          aria-label="Pokédex catalog"
          className="mt-6 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_240px] xl:grid-cols-[260px_minmax(0,1fr)_260px] gap-5 items-start"
        >
          <StaticSidePanel
            imageSrc="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png"
            alt="Pikachu official artwork"
            title="Partner Spotlight"
            subtitle="Kanto Electric Archive"
            backdropClass="bg-gradient-to-b from-amber-50 via-amber-100/70 to-orange-100/70"
            accentLabel="Kanto"
            dexBadge="#025"
          />

          <div className="min-w-0">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={handleSearchSubmit}
              onClear={handleClearSearch}
              totalCount={totalCount}
              loadedCount={pokemons.length}
              activeQuery={activeQuery}
            />

            {errorMessage && (
              <div
                role="alert"
                className="mt-2 rounded-xl border border-red-200 bg-red-50 p-4 flex items-center justify-between gap-4"
              >
                <p className="text-sm text-red-800">{errorMessage}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </button>
              </div>
            )}

            {isInitialLoading && (
              <div
                data-testid="pokemon-skeleton-grid"
                className="mt-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"
              >
                {Array.from({ length: PAGE_LIMIT }).map((_, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 flex items-center gap-3 animate-pulse"
                  >
                    <div className="w-16 h-16 rounded-lg bg-slate-100 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-24 bg-slate-200 rounded" />
                      <div className="flex gap-1.5">
                        <div className="h-5 w-12 bg-slate-100 rounded-md" />
                        <div className="h-5 w-12 bg-slate-100 rounded-md" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isInitialLoading && !errorMessage && pokemons.length === 0 && (
              <div className="mt-2 rounded-xl border border-slate-200 bg-white p-10 text-center">
                <h2 className="text-base font-semibold text-slate-900">
                  No matching Pokémon found
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  No species matched &ldquo;{activeQuery}&rdquo;. Try another name or Pokédex number.
                </p>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="mt-4 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            )}

            {!isInitialLoading && pokemons.length > 0 && (
              <div
                data-testid="pokemon-grid"
                className="mt-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3"
              >
                {pokemons.map((pokemon) => (
                  <PokemonCard
                    key={`${pokemon.id}-${pokemon.name}`}
                    pokemon={pokemon}
                    onSelect={setSelectedPokemon}
                  />
                ))}
              </div>
            )}

            <div ref={sentinelRef} className="mt-6 pb-8 flex flex-col items-center gap-3">
              {isLoadingMore && (
                <div className="inline-flex items-center gap-2 text-sm text-slate-600 py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                  <span>Loading more Pokémon…</span>
                </div>
              )}

              {!isInitialLoading && !isLoadingMore && hasMore && pokemons.length > 0 && (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-sm font-medium shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
                >
                  Load More Pokémon
                </button>
              )}

              {!isInitialLoading && !hasMore && pokemons.length > 0 && (
                <p className="text-xs text-slate-400 py-2">
                  End of Pokédex results
                </p>
              )}
            </div>
          </div>

          <StaticSidePanel
            imageSrc="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/249.png"
            alt="Lugia official artwork"
            title="Guardian Archive"
            subtitle="Johto Legendary Registry"
            backdropClass="bg-gradient-to-b from-sky-50 via-indigo-50 to-slate-100"
            accentLabel="Johto"
            dexBadge="#249"
          />
        </section>
      </main>

      <PokemonDetailModal
        pokemon={selectedPokemon}
        onClose={() => setSelectedPokemon(null)}
      />
    </div>
  );
}
