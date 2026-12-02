import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

const description =
  'Explore Pokémon species with live search, infinite scroll pagination, and detailed artwork cards powered by a Node.js PokeAPI aggregator.';

export const metadata: Metadata = {
  title: 'Fullstack Pokédex',
  description,
  openGraph: {
    title: 'Fullstack Pokédex',
    description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fullstack Pokédex',
    description,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${jetbrains.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 antialiased selection:bg-amber-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
