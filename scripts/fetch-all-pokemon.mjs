/**
 * Script de pré-fetch : récupère les 649 Pokémon (Gen 1-5) depuis PokéAPI
 * et génère src/data/pokemon.json pour embarquer les données dans le bundle.
 *
 * Usage : node scripts/fetch-all-pokemon.mjs
 */

import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT    = resolve(__dirname, '../src/data/pokemon.json');
const TOTAL     = 649;
const BATCH     = 20;
const TIMEOUT   = 12_000;

function formatName(apiName) {
  const overrides = {
    'nidoran-f': 'Nidoran♀', 'nidoran-m': 'Nidoran♂',
    'mr-mime':   'Mr. Mime',  'farfetchd': "Farfetch'd",
    'ho-oh':     'Ho-Oh',     'mime-jr':   'Mime Jr.',
    'porygon-z': 'Porygon-Z',
  };
  if (overrides[apiName]) return overrides[apiName];
  return apiName.charAt(0).toUpperCase() + apiName.slice(1);
}

async function fetchWithTimeout(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

async function fetchPokemon(id) {
  const res = await fetchWithTimeout(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} — #${id}`);
  const d = await res.json();
  return {
    id:      d.id,
    name:    d.name,
    nameFr:  formatName(d.name),
    types:   d.types.map(t => t.type.name),
    hp:      d.stats.find(s => s.stat.name === 'hp')?.base_stat      ?? 0,
    attack:  d.stats.find(s => s.stat.name === 'attack')?.base_stat  ?? 0,
    defense: d.stats.find(s => s.stat.name === 'defense')?.base_stat ?? 0,
    speed:   d.stats.find(s => s.stat.name === 'speed')?.base_stat   ?? 0,
    moves:   d.moves.slice(0, 20).map(m => m.move.name),
    sprite:   d.sprites.front_default,
    spriteHD: d.sprites.other?.['official-artwork']?.front_default ?? d.sprites.front_default,
  };
}

// ── Main ────────────────────────────────────────────────────────────────────

console.log(`\n🚀 Fetch PokéAPI — ${TOTAL} Pokémon (Gen 1–5)\n`);

const all = [];
const failed = [];
const start = Date.now();

for (let i = 1; i <= TOTAL; i += BATCH) {
  const ids   = Array.from({ length: Math.min(BATCH, TOTAL - i + 1) }, (_, k) => i + k);
  const wave  = Math.ceil(i / BATCH);
  const total = Math.ceil(TOTAL / BATCH);
  const pct   = Math.round((i - 1) / TOTAL * 100);

  process.stdout.write(`   [${String(pct).padStart(3)}%] Vague ${String(wave).padStart(2)}/${total} — #${i}–#${ids[ids.length-1]} ... `);

  const t0 = Date.now();
  const settled = await Promise.allSettled(ids.map(fetchPokemon));

  settled.forEach((r, k) => {
    if (r.status === 'fulfilled') {
      all.push(r.value);
    } else {
      const id = ids[k];
      console.error(`\n   ⚠️  #${id} échoué : ${r.reason.message}`);
      failed.push(id);
    }
  });

  console.log(`✅ ${Date.now() - t0}ms`);
}

const elapsed = ((Date.now() - start) / 1000).toFixed(1);

// Tri par ID
all.sort((a, b) => a.id - b.id);

// Écriture du JSON
mkdirSync(resolve(__dirname, '../src/data'), { recursive: true });
writeFileSync(OUTPUT, JSON.stringify(all));

const kb = Math.round(Buffer.byteLength(JSON.stringify(all)) / 1024);

console.log(`\n${'─'.repeat(55)}`);
console.log(`✅  ${all.length} Pokémon sauvegardés dans src/data/pokemon.json`);
if (failed.length) console.log(`⚠️  ${failed.length} échecs : ${failed.join(', ')}`);
console.log(`   Taille fichier : ${kb} KB`);
console.log(`   Temps total    : ${elapsed}s`);
console.log(`${'─'.repeat(55)}\n`);
