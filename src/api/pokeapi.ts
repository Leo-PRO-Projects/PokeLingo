import type { Pokemon } from '../types/pokemon';

const CACHE_VERSION = 'v3'; // bump: suppression du nom FR via species
export const BATCH_SIZE = 20;

function cacheKey(id: number) {
  return `pokelingo_pokemon_${CACHE_VERSION}_${id}`;
}

/** Formate le nom API anglais en nom affichable : "mr-mime" → "Mr. Mime" */
function formatName(apiName: string): string {
  const overrides: Record<string, string> = {
    'nidoran-f': 'Nidoran♀',
    'nidoran-m': 'Nidoran♂',
    'mr-mime':   'Mr. Mime',
    'farfetchd': "Farfetch'd",
    'ho-oh':     'Ho-Oh',
    'mime-jr':   'Mime Jr.',
    'porygon-z': 'Porygon-Z',
  };
  if (overrides[apiName]) return overrides[apiName];
  // Cas général : majuscule initiale, garder les tirets
  return apiName.charAt(0).toUpperCase() + apiName.slice(1);
}

export async function fetchPokemon(id: number): Promise<Pokemon> {
  const cached = localStorage.getItem(cacheKey(id));
  if (cached) return JSON.parse(cached) as Pokemon;

  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!res.ok) throw new Error(`Erreur PokéAPI pour le Pokémon #${id}`);
  const data = await res.json();

  const pokemon: Pokemon = {
    id:      data.id,
    name:    data.name,
    nameFr:  formatName(data.name),
    types:   data.types.map((t: { type: { name: string } }) => t.type.name),
    hp:      data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'hp')?.base_stat      ?? 0,
    attack:  data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'attack')?.base_stat  ?? 0,
    defense: data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'defense')?.base_stat ?? 0,
    speed:   data.stats.find((s: { stat: { name: string } }) => s.stat.name === 'speed')?.base_stat   ?? 0,
    moves:   data.moves.slice(0, 20).map((m: { move: { name: string } }) => m.move.name),
    sprite:   data.sprites.front_default,
    spriteHD: data.sprites.other?.['official-artwork']?.front_default ?? data.sprites.front_default,
  };

  localStorage.setItem(cacheKey(id), JSON.stringify(pokemon));
  return pokemon;
}

/**
 * Charge les Pokémon par vagues de BATCH_SIZE.
 * onProgress(chargés, total) est appelé après chaque vague.
 */
export async function fetchPokemonPoolBatched(
  ids: number[],
  onProgress?: (loaded: number, total: number) => void
): Promise<Pokemon[]> {
  const results: Pokemon[] = [];

  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const batch = ids.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(batch.map(fetchPokemon));
    results.push(...batchResults);
    onProgress?.(results.length, ids.length);
  }

  return results;
}
