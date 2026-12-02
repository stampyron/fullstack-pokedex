'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Compass } from 'lucide-react';

interface StaticSidePanelProps {
  imageSrc: string;
  alt: string;
  title: string;
  subtitle: string;
  backdropClass: string;
  accentLabel: string;
  dexBadge: string;
}

export function StaticSidePanel({
  imageSrc,
  alt,
  title,
  subtitle,
  backdropClass,
  accentLabel,
  dexBadge,
}: StaticSidePanelProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <aside
      aria-label={title}
      className="hidden lg:block lg:sticky lg:top-4 self-start"
    >
      <div className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs">
        <div
          className={`relative aspect-[3/4] w-full flex flex-col items-center justify-center p-5 overflow-hidden ${backdropClass}`}
        >
          <svg
            viewBox="0 0 220 220"
            aria-hidden="true"
            className="absolute inset-0 m-auto w-48 h-48 text-slate-900/[0.06] pointer-events-none"
          >
            <circle cx="110" cy="110" r="96" fill="none" stroke="currentColor" strokeWidth="10" />
            <path d="M14 110h192" stroke="currentColor" strokeWidth="10" />
            <circle cx="110" cy="110" r="28" fill="none" stroke="currentColor" strokeWidth="10" />
          </svg>

          <div className="relative z-10 w-full flex items-center justify-between text-[11px] font-mono text-slate-500/90 mb-auto">
            <span>{accentLabel}</span>
            <span className="tabular-nums">{dexBadge}</span>
          </div>

          {!hasError ? (
            <Image
              src={imageSrc}
              alt={alt}
              width={192}
              height={192}
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className="relative z-10 w-44 h-44 xl:w-48 xl:h-48 object-contain my-auto drop-shadow-md"
            />
          ) : (
            <div className="relative z-10 my-auto flex flex-col items-center justify-center p-6 text-center">
              <Compass className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-sm font-medium text-slate-700">{title}</span>
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-slate-100 bg-white">
          <p className="text-sm font-semibold text-slate-900 truncate">{title}</p>
          <p className="text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>
        </div>
      </div>
    </aside>
  );
}
