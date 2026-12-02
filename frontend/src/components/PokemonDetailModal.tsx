'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  formatDexNumber,
  formatHeightMeters,
  formatPokemonName,
  formatWeightKg,
  getTypeStyle,
  type PokemonSummary,
} from '@/lib/pokemon';

interface PokemonDetailModalProps {
  pokemon: PokemonSummary | null;
  onClose: () => void;
}

export function PokemonDetailModal({ pokemon, onClose }: PokemonDetailModalProps) {
  const [failedImageId, setFailedImageId] = useState<number | null>(null);

  useEffect(() => {
    if (!pokemon) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pokemon, onClose]);

  if (!pokemon) {
    return null;
  }

  const displayName = formatPokemonName(pokemon.name);
  const imgError = failedImageId === pokemon.id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pokemon-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {formatDexNumber(pokemon.id)}
            </span>
            <h2
              id="pokemon-modal-title"
              className="text-2xl font-bold text-slate-900 mt-0.5"
            >
              {displayName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-5 rounded-xl bg-slate-50 border border-slate-100 p-6 flex items-center justify-center">
          {pokemon.image && !imgError ? (
            <Image
              src={pokemon.image}
              alt={displayName}
              width={176}
              height={176}
              referrerPolicy="no-referrer"
              onError={() => setFailedImageId(pokemon.id)}
              className="w-44 h-44 object-contain"
            />
          ) : (
            <div className="w-44 h-44 flex items-center justify-center text-slate-400 text-sm">
              Artwork unavailable
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-5">
          {pokemon.types.map((typeName) => {
            const style = getTypeStyle(typeName);
            return (
              <span
                key={typeName}
                className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-semibold capitalize ${style.bg} ${style.text} ${style.border}`}
              >
                {typeName}
              </span>
            );
          })}
        </div>

        <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
          <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
            <dt className="text-xs text-slate-500">Height</dt>
            <dd className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
              {formatHeightMeters(pokemon.height)}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 border border-slate-100">
            <dt className="text-xs text-slate-500">Weight</dt>
            <dd className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
              {formatWeightKg(pokemon.weight)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
