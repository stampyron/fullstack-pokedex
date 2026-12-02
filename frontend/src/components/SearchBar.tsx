import { type FormEvent } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (nextValue: string) => void;
  onSubmit: (query: string) => void;
  onClear: () => void;
  totalCount: number | null;
  loadedCount: number;
  activeQuery: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  totalCount,
  loadedCount,
  activeQuery,
}: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(value);
  };

  return (
    <div className="sticky top-0 z-20 bg-slate-50 pt-3 pb-3 -mt-3">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Filter Pokémon by name"
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
      >
        <div className="relative flex-1 flex items-center min-w-0">
          <Search
            className="w-4 h-4 text-slate-400 ml-3 shrink-0 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Pokemon Name"
            aria-label="Pokemon Name"
            className="w-full bg-transparent px-2.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {value.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear search"
              className="p-1.5 mr-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
        >
          Search
        </button>
      </form>

      <div className="mt-2 px-1 flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">
          {totalCount !== null
            ? `Showing ${loadedCount} of ${totalCount.toLocaleString()} Pokémon`
            : `Showing ${loadedCount} Pokémon`}
          {activeQuery ? ` · Query: "${activeQuery}"` : ''}
        </span>
        {activeQuery && (
          <button
            type="button"
            onClick={onClear}
            className="text-amber-700 hover:text-amber-800 font-medium underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            Reset filter
          </button>
        )}
      </div>
    </div>
  );
}
