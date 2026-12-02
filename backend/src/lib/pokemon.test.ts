import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOffset,
  extractPokemonIdFromUrl,
  filterPokemonIndex,
  transformPokeApiDetail,
} from './pokemon.js';

test('calculateOffset computes pagination offset and enforces safe bounds', () => {
  assert.deepEqual(calculateOffset(1, 18), { page: 1, limit: 18, offset: 0 });
  assert.deepEqual(calculateOffset('3', '15'), { page: 3, limit: 15, offset: 30 });
  assert.deepEqual(calculateOffset(-2, 500), { page: 1, limit: 100, offset: 0 });
  assert.deepEqual(calculateOffset(undefined, undefined), { page: 1, limit: 18, offset: 0 });
});

test('extractPokemonIdFromUrl parses numeric Pokédex ID from PokeAPI resource URL', () => {
  assert.equal(extractPokemonIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/'), 25);
  assert.equal(extractPokemonIdFromUrl('https://pokeapi.co/api/v2/pokemon/1008'), 1008);
  assert.equal(extractPokemonIdFromUrl('invalid-url'), 0);
});

test('transformPokeApiDetail prefers official-artwork and normalizes payload', () => {
  const transformed = transformPokeApiDetail({
    id: 2,
    name: 'ivysaur',
    height: 10,
    weight: 130,
    sprites: {
      front_default: 'https://example.com/sprite-2.png',
      other: {
        'official-artwork': {
          front_default: 'https://example.com/official-2.png',
        },
      },
    },
    types: [
      { slot: 2, type: { name: 'poison' } },
      { slot: 1, type: { name: 'grass' } },
    ],
  });

  assert.deepEqual(transformed, {
    id: 2,
    name: 'ivysaur',
    image: 'https://example.com/official-2.png',
    types: ['grass', 'poison'],
    height: 10,
    weight: 130,
  });
});

test('transformPokeApiDetail falls back to front_default when official-artwork is absent', () => {
  const transformed = transformPokeApiDetail({
    id: 100,
    name: 'voltorb',
    height: 5,
    weight: 104,
    sprites: {
      front_default: 'https://example.com/voltorb.png',
    },
    types: [{ slot: 1, type: { name: 'electric' } }],
  });

  assert.equal(transformed.image, 'https://example.com/voltorb.png');
  assert.deepEqual(transformed.types, ['electric']);
});

test('filterPokemonIndex matches case-insensitively by name or numeric ID', () => {
  const sample = [
    { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
    { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
    { name: 'charizard', url: 'https://pokeapi.co/api/v2/pokemon/6/' },
    { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
  ];

  assert.deepEqual(
    filterPokemonIndex(sample, 'CHAR').map((pokemon) => pokemon.name),
    ['charizard'],
  );
  assert.deepEqual(
    filterPokemonIndex(sample, '#25').map((pokemon) => pokemon.name),
    ['pikachu'],
  );
  assert.equal(filterPokemonIndex(sample, '   ').length, 4);
});
