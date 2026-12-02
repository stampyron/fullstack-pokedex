'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  formatDexNumber,
  formatPokemonName,
  getTypeStyle,
  type PokemonSummary,
} from '@/lib/pokemon';

interface PokemonCardProps {
  pokemon: PokemonSummary;
  onSelect: (pokemon: PokemonSummary) => void;
}

export function PokemonCard({ pokemon, onSelect }: PokemonCardProps) {
  const [imgError, setImgError] = useState(false);
  const displayName = formatPokemonName(pokemon.name);

  return (
    <button
      type="button"
      onClick={() => onSelect(pokemon)}
      aria-label={`Inspect ${displayName} (${formatDexNumber(pokemon.id)})`}
      className="group w-full text-left rounded-xl border border-slate-200 bg-white p-3 shadow-xs hover:border-slate-300 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-150 flex items-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
    >
      <div className="w-14 h-14 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
        {pokemon.image && !imgError ? (
          <Image
            src={pokemon.image}
            alt={displayName}
            width={48}
            height={48}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-12 h-12 object-contain group-hover:scale-105 transition-transform duration-150"
          />
        ) : (
          <svg viewBox="0 0 32 32" className="w-7 h-7 text-slate-300" aria-hidden="true">
            <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M3 16h26" stroke="currentColor" strokeWidth="2" />
            <circle cx="16" cy="16" r="4" fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
          </svg>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <span className="block text-[11px] font-mono tabular-nums text-slate-400 leading-none mb-1">
          {formatDexNumber(pokemon.id)}
        </span>
        <h3 className="text-[14px] font-semibold text-slate-900 truncate leading-tight">
          {displayName}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          {pokemon.types.map((typeName) => {
            const style = getTypeStyle(typeName);
            return (
              <span
                key={typeName}
                className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[11px] font-medium capitalize leading-tight ${style.bg} ${style.text} ${style.border}`}
              >
                {typeName}
              </span>
            );
          })}
        </div>
      </div>
    </button>
  );
}
