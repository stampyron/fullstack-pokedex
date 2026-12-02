export interface PokemonSummary {
  id: number;
  name: string;
  image: string;
  types: string[];
  height: number;
  weight: number;
}

export function formatPokemonName(name: string): string {
  return name
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatDexNumber(id: number): string {
  if (!id || id < 1) {
    return '#---';
  }
  return `#${String(id).padStart(3, '0')}`;
}

export function formatHeightMeters(decimeters: number): string {
  return `${(decimeters / 10).toFixed(1)} m`;
}

export function formatWeightKg(hectograms: number): string {
  return `${(hectograms / 10).toFixed(1)} kg`;
}

export interface TypeStyleToken {
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export const TYPE_STYLES: Record<string, TypeStyleToken> = {
  grass: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  poison: {
    bg: 'bg-fuchsia-50',
    text: 'text-fuchsia-800',
    border: 'border-fuchsia-200',
    dot: 'bg-fuchsia-500',
  },
  fire: {
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
  },
  flying: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
  },
  water: {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  electric: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  bug: {
    bg: 'bg-lime-50',
    text: 'text-lime-800',
    border: 'border-lime-200',
    dot: 'bg-lime-600',
  },
  normal: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
  },
  ground: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
    dot: 'bg-yellow-600',
  },
  fairy: {
    bg: 'bg-pink-50',
    text: 'text-pink-800',
    border: 'border-pink-200',
    dot: 'bg-pink-500',
  },
  fighting: {
    bg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-200',
    dot: 'bg-red-600',
  },
  psychic: {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
  rock: {
    bg: 'bg-stone-100',
    text: 'text-stone-700',
    border: 'border-stone-300',
    dot: 'bg-stone-500',
  },
  steel: {
    bg: 'bg-zinc-100',
    text: 'text-zinc-700',
    border: 'border-zinc-300',
    dot: 'bg-zinc-500',
  },
  ice: {
    bg: 'bg-cyan-50',
    text: 'text-cyan-800',
    border: 'border-cyan-200',
    dot: 'bg-cyan-500',
  },
  ghost: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200',
    dot: 'bg-indigo-500',
  },
  dragon: {
    bg: 'bg-violet-50',
    text: 'text-violet-800',
    border: 'border-violet-200',
    dot: 'bg-violet-600',
  },
  dark: {
    bg: 'bg-neutral-100',
    text: 'text-neutral-800',
    border: 'border-neutral-300',
    dot: 'bg-neutral-700',
  },
};

export function getTypeStyle(typeName: string): TypeStyleToken {
  return (
    TYPE_STYLES[typeName.toLowerCase()] ?? {
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-200',
      dot: 'bg-slate-400',
    }
  );
}
