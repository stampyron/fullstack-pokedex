'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ArtworkLayer {
  src: string;
  alt: string;
  className: string;
}

interface CarouselSlide {
  id: string;
  backdropClass: string;
  glowClass: string;
  kicker: string;
  kickerClass: string;
  title: string;
  subtitle: string;
  artworks: ArtworkLayer[];
}

const POKEAPI_OFFICIAL_ART =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';

const CAROUSEL_SLIDES: CarouselSlide[] = [
  {
    id: 'kanto-starters',
    backdropClass: 'bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900',
    glowClass: 'bg-emerald-400/20',
    kicker: 'Regional Field Archive',
    kickerClass: 'text-emerald-300',
    title: 'Pokédex Species Directory',
    subtitle: 'Browse complete official artwork, elemental types, and field measurements.',
    artworks: [
      {
        src: `${POKEAPI_OFFICIAL_ART}/1.png`,
        alt: 'Bulbasaur official artwork',
        className: 'w-28 h-28 sm:w-36 sm:h-36 -mr-5 translate-y-2 drop-shadow-xl',
      },
      {
        src: `${POKEAPI_OFFICIAL_ART}/4.png`,
        alt: 'Charmander official artwork',
        className: 'w-32 h-32 sm:w-40 sm:h-40 z-10 -translate-y-1 drop-shadow-2xl',
      },
      {
        src: `${POKEAPI_OFFICIAL_ART}/7.png`,
        alt: 'Squirtle official artwork',
        className: 'w-28 h-28 sm:w-36 sm:h-36 -ml-5 translate-y-2 drop-shadow-xl',
      },
    ],
  },
  {
    id: 'battle-compendium',
    backdropClass: 'bg-gradient-to-br from-slate-950 via-orange-950 to-amber-900',
    glowClass: 'bg-amber-400/20',
    kicker: 'Battle Compendium',
    kickerClass: 'text-amber-300',
    title: 'Iconic Arena & Matchups',
    subtitle: 'Search any species by name or Pokédex number in real time.',
    artworks: [
      {
        src: `${POKEAPI_OFFICIAL_ART}/6.png`,
        alt: 'Charizard official artwork',
        className: 'w-36 h-36 sm:w-48 sm:h-48 -mr-6 z-10 drop-shadow-2xl',
      },
      {
        src: `${POKEAPI_OFFICIAL_ART}/150.png`,
        alt: 'Mewtwo official artwork',
        className: 'w-32 h-32 sm:w-44 sm:h-44 translate-y-1 drop-shadow-2xl',
      },
    ],
  },
  {
    id: 'specimen-index',
    backdropClass: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-sky-900',
    glowClass: 'bg-sky-400/20',
    kicker: 'Research Conservatory',
    kickerClass: 'text-sky-300',
    title: 'Aggregated Specimen Index',
    subtitle: 'Powered by unified backend PokeAPI caching and official sprites.',
    artworks: [
      {
        src: `${POKEAPI_OFFICIAL_ART}/25.png`,
        alt: 'Pikachu official artwork',
        className: 'w-28 h-28 sm:w-36 sm:h-36 -mr-4 translate-y-2 z-10 drop-shadow-xl',
      },
      {
        src: `${POKEAPI_OFFICIAL_ART}/133.png`,
        alt: 'Eevee official artwork',
        className: 'w-26 h-26 sm:w-32 sm:h-32 translate-y-4 drop-shadow-xl',
      },
      {
        src: `${POKEAPI_OFFICIAL_ART}/94.png`,
        alt: 'Gengar official artwork',
        className: 'w-30 h-30 sm:w-38 sm:h-38 -ml-3 -translate-y-1 drop-shadow-2xl',
      },
    ],
  },
];

function RemoteArtwork({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return null;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={256}
      height={256}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain select-none pointer-events-none ${className}`}
    />
  );
}

export function TopBanners() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isPaused || prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((previous) => (previous + 1) % CAROUSEL_SLIDES.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goToPrevious = () => {
    setActiveIndex(
      (previous) => (previous - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length,
    );
  };

  const goToNext = () => {
    setActiveIndex((previous) => (previous + 1) % CAROUSEL_SLIDES.length);
  };

  const activeSlide = CAROUSEL_SLIDES[activeIndex];

  return (
    <section
      aria-label="Featured Pokédex highlights"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4"
    >
      <div
        className="lg:col-span-8 relative h-[240px] sm:h-[296px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-xs"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
      >
        {CAROUSEL_SLIDES.map((slide, index) => {
          const isCurrent = index === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-500 ${slide.backdropClass} ${
                isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div
                aria-hidden="true"
                className={`absolute -right-12 -top-12 w-80 h-80 rounded-full blur-3xl ${slide.glowClass}`}
              />
              <svg
                viewBox="0 0 320 320"
                aria-hidden="true"
                className="absolute -right-10 -bottom-16 w-72 h-72 text-white/[0.06]"
              >
                <circle cx="160" cy="160" r="140" fill="none" stroke="currentColor" strokeWidth="14" />
                <path d="M20 160h280" stroke="currentColor" strokeWidth="14" />
                <circle cx="160" cy="160" r="42" fill="none" stroke="currentColor" strokeWidth="14" />
              </svg>

              <div className="absolute inset-y-0 right-4 sm:right-8 flex items-center justify-end pointer-events-none">
                <div className="flex items-center justify-center opacity-85 sm:opacity-100">
                  {slide.artworks.map((art) => (
                    <RemoteArtwork
                      key={art.src}
                      src={art.src}
                      alt={art.alt}
                      className={art.className}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-transparent"
        />

        <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8 max-w-md sm:max-w-lg">
          <p className={`text-xs font-medium tracking-wide mb-1.5 ${activeSlide.kickerClass}`}>
            {activeSlide.kicker}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance leading-tight">
            {activeSlide.title}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-200 leading-relaxed">
            {activeSlide.subtitle}
          </p>
        </div>

        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="Previous banner slide"
            className="w-9 h-9 rounded-lg bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/20 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next banner slide"
            className="w-9 h-9 rounded-lg bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/20 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div
          className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2"
          role="tablist"
          aria-label="Carousel slide indicators"
        >
          {CAROUSEL_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show slide ${index + 1}: ${slide.title}`}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 rounded-full transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  isActive ? 'w-7 bg-amber-400' : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-4 lg:h-[296px]">
        <div className="relative h-[140px] lg:h-auto rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-sky-950 via-cyan-900 to-teal-800 shadow-xs flex items-end justify-between p-4">
          <div
            aria-hidden="true"
            className="absolute -right-6 -top-6 w-36 h-36 rounded-full bg-cyan-300/20 blur-2xl"
          />
          <div className="relative z-10 max-w-[58%]">
            <span className="text-xs font-medium text-cyan-200">Sea &amp; Sky</span>
            <h2 className="text-base font-semibold text-white leading-snug mt-0.5">
              Oceanic Field Atlas
            </h2>
            <p className="text-xs text-cyan-100/80 mt-0.5 truncate">
              Lapras &amp; Dragonite
            </p>
          </div>

          <div className="relative z-10 flex items-center -space-x-4 shrink-0 pointer-events-none">
            <RemoteArtwork
              src={`${POKEAPI_OFFICIAL_ART}/131.png`}
              alt="Lapras official artwork"
              className="w-24 h-24 drop-shadow-lg"
            />
            <RemoteArtwork
              src={`${POKEAPI_OFFICIAL_ART}/149.png`}
              alt="Dragonite official artwork"
              className="w-22 h-22 -translate-y-1 drop-shadow-lg"
            />
          </div>
        </div>

        <div className="relative h-[140px] lg:h-auto rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs flex items-center justify-between px-5 py-4">
          <div className="min-w-0 pr-3">
            <span className="text-xs font-medium text-amber-700">Elemental Matrix</span>
            <h2 className="text-base font-semibold text-slate-900 leading-snug mt-0.5">
              18 Type Classifications
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Grass · Fire · Water · Electric · Dragon &amp; more
            </p>
          </div>
          <svg
            viewBox="0 0 88 88"
            className="w-20 h-20 shrink-0"
            aria-hidden="true"
          >
            <circle cx="44" cy="44" r="40" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1.5" />
            <path d="M4 44h80" stroke="#CBD5E1" strokeWidth="2.5" />
            <circle cx="44" cy="44" r="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="44" cy="44" r="6" fill="#F59E0B" />
            <circle cx="24" cy="24" r="5" fill="#10B981" />
            <circle cx="64" cy="24" r="5" fill="#F97316" />
            <circle cx="24" cy="64" r="5" fill="#3B82F6" />
            <circle cx="64" cy="64" r="5" fill="#EAB308" />
          </svg>
        </div>
      </div>
    </section>
  );
}
