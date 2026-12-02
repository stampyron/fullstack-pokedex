import express, { type NextFunction, type Request, type Response } from 'express';
import { calculateOffset } from './lib/pokemon.js';
import { getPokemonPage } from './services/pokeapi.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/pokemons', async (req: Request, res: Response) => {
    try {
      const { page, limit } = calculateOffset(req.query.page, req.query.limit);
      const searchQuery =
        typeof req.query.search === 'string' ? req.query.search.trim() : '';

      const { pokemons, totalCount, hasMore } = await getPokemonPage(
        page,
        limit,
        searchQuery,
      );

      res.setHeader('X-Total-Count', String(totalCount));
      res.setHeader('X-Page', String(page));
      res.setHeader('X-Limit', String(limit));
      res.setHeader('X-Has-More', String(hasMore));

      res.json(pokemons);
    } catch (error) {
      console.error('Error fetching Pokémon data:', error);
      res.status(502).json({
        error: 'Failed to aggregate Pokémon data from PokeAPI. Please try again.',
      });
    }
  });

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
