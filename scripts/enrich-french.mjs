/**
 * Enrichit src/data/pokemon.json avec :
 *  - Les noms français des Pokémon  (GET /pokemon-species/{id})
 *  - Les noms français des capacités (GET /move/{slug})
 *
 * Usage : node scripts/enrich-french.mjs
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const JSON_PATH  = resolve(__dirname, '../src/data/pokemon.json');
const BATCH      = 20;
const TIMEOUT    = 12_000;

// ── Utilitaires ────────────────────────────────────────────────────────────

async function fetchWithTimeout(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return res;
  } finally {
    clearTimeout(t);
  }
}

async function getFrenchName(url) {
  try {
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const data = await res.json();
    const entry = data.names?.find(n => n.language.name === 'fr');
    return entry?.name ?? null;
  } catch {
    return null;
  }
}

function progress(label, done, total, ms) {
  const pct = Math.round(done / total * 100);
  const bar = '█'.repeat(Math.floor(pct / 5)) + '░'.repeat(20 - Math.floor(pct / 5));
  process.stdout.write(`\r   ${label} [${bar}] ${pct}% (${done}/${total}) — ${ms}ms/vague `);
}

// ── Chargement JSON ────────────────────────────────────────────────────────

console.log('\n🇫🇷  Enrichissement des données en français\n');
const pokemon = JSON.parse(readFileSync(JSON_PATH, 'utf-8'));
console.log(`   ${pokemon.length} Pokémon chargés depuis pokemon.json\n`);

// ── Étape 1 : Noms français des Pokémon ───────────────────────────────────

console.log('📛 Étape 1/2 — Noms français des Pokémon');
let namesFetched = 0;
let namesFailed  = 0;

for (let i = 0; i < pokemon.length; i += BATCH) {
  const batch = pokemon.slice(i, i + BATCH);
  const t0 = Date.now();

  const results = await Promise.allSettled(
    batch.map(p => getFrenchName(`https://pokeapi.co/api/v2/pokemon-species/${p.id}`))
  );

  results.forEach((r, k) => {
    if (r.status === 'fulfilled' && r.value) {
      pokemon[i + k].nameFr = r.value;
      namesFetched++;
    } else {
      namesFailed++;
    }
  });

  progress('Noms', i + batch.length, pokemon.length, Date.now() - t0);
}

console.log(`\n   ✅ ${namesFetched} noms FR récupérés${namesFailed ? ` — ⚠️ ${namesFailed} échecs` : ''}\n`);

// ── Étape 2 : Noms français des capacités ─────────────────────────────────

// Collecter tous les slugs uniques
const allSlugs  = [...new Set(pokemon.flatMap(p => p.moves))];
console.log(`🥊 Étape 2/2 — Noms français de ${allSlugs.length} capacités uniques`);

const moveMap   = {};
let movesFetched = 0;
let movesFailed  = 0;

for (let i = 0; i < allSlugs.length; i += BATCH) {
  const batch = allSlugs.slice(i, i + BATCH);
  const t0 = Date.now();

  const results = await Promise.allSettled(
    batch.map(slug => getFrenchName(`https://pokeapi.co/api/v2/move/${slug}`))
  );

  results.forEach((r, k) => {
    const slug = batch[k];
    if (r.status === 'fulfilled' && r.value) {
      moveMap[slug] = r.value;
      movesFetched++;
    } else {
      // Garde le slug formaté comme fallback
      moveMap[slug] = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-');
      movesFailed++;
    }
  });

  progress('Capacités', Math.min(i + BATCH, allSlugs.length), allSlugs.length, Date.now() - t0);
}

console.log(`\n   ✅ ${movesFetched} capacités FR récupérées${movesFailed ? ` — ⚠️ ${movesFailed} fallbacks EN` : ''}\n`);

// ── Application des traductions ────────────────────────────────────────────

pokemon.forEach(p => {
  p.moves = p.moves.map(slug => moveMap[slug] ?? slug);
});

// ── Sauvegarde ─────────────────────────────────────────────────────────────

writeFileSync(JSON_PATH, JSON.stringify(pokemon));

const kb = Math.round(Buffer.byteLength(JSON.stringify(pokemon)) / 1024);

console.log('─'.repeat(55));
console.log(`✅  pokemon.json mis à jour (${kb} KB)`);
console.log(`   Exemple : #1 → "${pokemon[0].nameFr}" | moves[0] → "${pokemon[0].moves[0]}"`);
console.log('─'.repeat(55) + '\n');
