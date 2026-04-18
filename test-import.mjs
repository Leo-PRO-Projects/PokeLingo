/**
 * Test headless : vérifie que le fetch PokéAPI fonctionne correctement.
 * Charge 20 Pokémon aléatoires parmi la Gen 1-5 en vagues de 5
 * et valide la structure des données retournées.
 */

const BATCH_SIZE = 5;
const SAMPLE_SIZE = 20;
const TIMEOUT_MS = 10_000;

// IDs Gen 1-5
const ALL_IDS = Array.from({ length: 649 }, (_, i) => i + 1);

function pickRandom(arr, n) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

function formatName(apiName) {
  const overrides = {
    'nidoran-f': 'Nidoran♀',
    'nidoran-m': 'Nidoran♂',
    'mr-mime':   'Mr. Mime',
    'farfetchd': "Farfetch'd",
    'ho-oh':     'Ho-Oh',
    'mime-jr':   'Mime Jr.',
    'porygon-z': 'Porygon-Z',
  };
  if (overrides[apiName]) return overrides[apiName];
  return apiName.charAt(0).toUpperCase() + apiName.slice(1);
}

async function fetchWithTimeout(url, ms = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPokemon(id) {
  const res = await fetchWithTimeout(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} pour #${id}`);
  const data = await res.json();

  return {
    id:      data.id,
    name:    data.name,
    nameFr:  formatName(data.name),
    types:   data.types.map(t => t.type.name),
    hp:      data.stats.find(s => s.stat.name === 'hp')?.base_stat      ?? 0,
    attack:  data.stats.find(s => s.stat.name === 'attack')?.base_stat  ?? 0,
    defense: data.stats.find(s => s.stat.name === 'defense')?.base_stat ?? 0,
    speed:   data.stats.find(s => s.stat.name === 'speed')?.base_stat   ?? 0,
    moves:   data.moves.slice(0, 20).map(m => m.move.name),
    sprite:   data.sprites.front_default,
    spriteHD: data.sprites.other?.['official-artwork']?.front_default ?? data.sprites.front_default,
  };
}

function validatePokemon(p) {
  const errors = [];
  if (!Number.isInteger(p.id) || p.id < 1)         errors.push('id invalide');
  if (typeof p.name !== 'string' || !p.name)        errors.push('name manquant');
  if (typeof p.nameFr !== 'string' || !p.nameFr)   errors.push('nameFr manquant');
  if (!Array.isArray(p.types) || p.types.length === 0) errors.push('types vide');
  if (typeof p.hp !== 'number' || p.hp <= 0)       errors.push('hp invalide');
  if (typeof p.attack !== 'number')                  errors.push('attack invalide');
  if (!Array.isArray(p.moves))                       errors.push('moves manquant');
  if (typeof p.sprite !== 'string')                  errors.push('sprite manquant');
  return errors;
}

// ─── Main ──────────────────────────────────────────────────────────────────────

const ids = pickRandom(ALL_IDS, SAMPLE_SIZE);
console.log(`\n🎮 PokémonLingo — Test de chargement headless`);
console.log(`   ${SAMPLE_SIZE} Pokémon aléatoires | vagues de ${BATCH_SIZE}\n`);
console.log(`   IDs sélectionnés : ${ids.join(', ')}\n`);

const results = [];
const errors  = [];
let loaded = 0;
const startTotal = Date.now();

for (let i = 0; i < ids.length; i += BATCH_SIZE) {
  const batch = ids.slice(i, i + BATCH_SIZE);
  const batchStart = Date.now();

  process.stdout.write(`   Vague ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(SAMPLE_SIZE / BATCH_SIZE)} — IDs [${batch.join(', ')}] ... `);

  try {
    const batchResults = await Promise.all(batch.map(fetchPokemon));
    const batchMs = Date.now() - batchStart;

    batchResults.forEach(p => {
      const errs = validatePokemon(p);
      if (errs.length > 0) {
        errors.push({ id: p.id, name: p.name, errs });
      } else {
        results.push(p);
      }
    });

    loaded += batchResults.length;
    console.log(`✅ (${batchMs}ms)`);

  } catch (e) {
    const batchMs = Date.now() - batchStart;
    console.log(`❌ ERREUR (${batchMs}ms) : ${e.message}`);
    errors.push({ batch, error: e.message });
  }
}

const totalMs = Date.now() - startTotal;

// ─── Rapport ──────────────────────────────────────────────────────────────────
console.log(`\n${'─'.repeat(55)}`);
console.log(`📊 Résultats`);
console.log(`${'─'.repeat(55)}`);
console.log(`  Chargés avec succès : ${results.length} / ${SAMPLE_SIZE}`);
console.log(`  Erreurs             : ${errors.length}`);
console.log(`  Temps total         : ${totalMs}ms (~${Math.round(totalMs / (SAMPLE_SIZE / BATCH_SIZE))}ms/vague)`);
console.log(`  Estimation 150 pk   : ~${Math.round(totalMs / SAMPLE_SIZE * 150 / 1000)}s`);

if (results.length > 0) {
  console.log(`\n📋 Échantillon de données (3 premiers) :`);
  results.slice(0, 3).forEach(p => {
    console.log(`  #${String(p.id).padEnd(4)} ${p.nameFr.padEnd(16)} | types: ${p.types.join('/')} | HP:${p.hp} ATK:${p.attack} DEF:${p.defense} SPD:${p.speed} | moves: ${p.moves.length} | sprite: ${p.sprite ? 'OK' : 'MANQUANT'}`);
  });
}

if (errors.length > 0) {
  console.log(`\n❌ Détail des erreurs :`);
  errors.forEach(e => console.log(`  ${JSON.stringify(e)}`));
}

console.log(`\n${results.length === SAMPLE_SIZE ? '✅ SUCCÈS — Import opérationnel' : '⚠️  PARTIEL — Vérifier les erreurs ci-dessus'}\n`);
