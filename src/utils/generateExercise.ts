import type { Exercise, ExerciseType, Pokemon } from '../types/pokemon';
import { TYPE_COLORS, TYPE_LABELS_FR } from '../types/pokemon';
import { shuffle, pickRandom, scrambleName } from './shuffle';

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attaque',
  defense: 'Défense',
  speed: 'Vitesse',
};

// Pondération : les nouveaux types ont même fréquence que les anciens
const EXERCISE_TYPES: ExerciseType[] = [
  'who_is',
  'type_qcm',
  'type_write',
  'attack_qcm',
  'stat_qcm',
  'name_scramble',
  'stat_compare',
  'true_false',
  'match_pairs',
];

export function generateExercise(pool: Pokemon[], forcedType?: ExerciseType): Exercise {
  const type = forcedType ?? EXERCISE_TYPES[Math.floor(Math.random() * EXERCISE_TYPES.length)];
  const pokemon = pool[Math.floor(Math.random() * pool.length)];

  switch (type) {
    case 'who_is':        return generateWhoIs(pokemon, pool);
    case 'type_qcm':      return generateTypeQCM(pokemon, pool);
    case 'type_write':    return generateTypeWrite(pokemon);
    case 'attack_qcm':    return generateAttackQCM(pokemon, pool);
    case 'stat_qcm':      return generateStatQCM(pokemon, pool);
    case 'name_scramble': return generateNameScramble(pokemon);
    case 'stat_compare':  return generateStatCompare(pool);
    case 'true_false':    return generateTrueFalse(pokemon);
    case 'match_pairs':   return generateMatchPairs(pool);
    default:              return generateWhoIs(pokemon, pool);
  }
}

// ─── Exercices existants ──────────────────────────────────────────────────────

function generateWhoIs(pokemon: Pokemon, pool: Pokemon[]): Exercise {
  const others = pickRandom(pool.filter((p) => p.id !== pokemon.id), 3).map((p) => p.nameFr);
  const choices = shuffle([pokemon.nameFr, ...others]);
  return { type: 'who_is', question: 'Qui est ce Pokémon ?', pokemon, answer: pokemon.nameFr, choices, mode: 'click' };
}

function generateTypeQCM(pokemon: Pokemon, pool: Pokemon[]): Exercise {
  const answer = pokemon.types[0];
  const allTypes = Array.from(new Set(pool.flatMap((p) => p.types)));
  const others = shuffle(allTypes.filter((t) => t !== answer)).slice(0, 3);
  const choices = shuffle([answer, ...others]);
  return { type: 'type_qcm', question: `Quel est le type principal de ${pokemon.nameFr} ?`, pokemon, answer, choices, mode: 'click' };
}

function generateTypeWrite(pokemon: Pokemon): Exercise {
  return { type: 'type_write', question: `Quel est le type principal de ${pokemon.nameFr} ?`, pokemon, answer: pokemon.types[0], mode: 'write' };
}

function generateAttackQCM(pokemon: Pokemon, pool: Pokemon[]): Exercise {
  const trueAttack = pokemon.moves[Math.floor(Math.random() * pokemon.moves.length)];
  const pokemonMoveSet = new Set(pokemon.moves);
  const fakeAttacks: string[] = [];
  for (const other of shuffle(pool.filter((p) => p.id !== pokemon.id))) {
    for (const move of shuffle(other.moves)) {
      if (!pokemonMoveSet.has(move) && !fakeAttacks.includes(move)) {
        fakeAttacks.push(move);
        if (fakeAttacks.length === 3) break;
      }
    }
    if (fakeAttacks.length === 3) break;
  }
  return { type: 'attack_qcm', question: `Laquelle de ces attaques appartient à ${pokemon.nameFr} ?`, pokemon, answer: trueAttack, choices: shuffle([trueAttack, ...fakeAttacks]), mode: 'click' };
}

function generateStatQCM(pokemon: Pokemon, pool: Pokemon[]): Exercise {
  const statKey = ['hp', 'attack', 'defense', 'speed'][Math.floor(Math.random() * 4)] as keyof Pick<Pokemon, 'hp' | 'attack' | 'defense' | 'speed'>;
  const answer = String(pokemon[statKey]);
  const baseVal = pokemon[statKey];
  const offsets = shuffle([-15, -10, -5, 5, 10, 15, -20, 20]).slice(0, 3);
  const fakes = offsets.map((o) => Math.max(1, baseVal + o)).filter((v) => String(v) !== answer).slice(0, 3).map(String);
  while (fakes.length < 3) {
    const other = pool.find((p) => p.id !== pokemon.id && String(p[statKey]) !== answer && !fakes.includes(String(p[statKey])));
    if (other) fakes.push(String(other[statKey])); else break;
  }
  return { type: 'stat_qcm', question: `Quel est la stat ${STAT_LABELS[statKey]} de ${pokemon.nameFr} ?`, pokemon, answer, choices: shuffle([answer, ...fakes]), mode: 'click' };
}

function generateNameScramble(pokemon: Pokemon): Exercise {
  return { type: 'name_scramble', question: 'Déchiffre le nom du Pokémon !', subtitle: scrambleName(pokemon.nameFr), pokemon, answer: pokemon.nameFr, mode: 'write' };
}

// ─── Nouveaux exercices ───────────────────────────────────────────────────────

function generateStatCompare(pool: Pokemon[]): Exercise {
  const [p1, p2] = pickRandom(pool, 2);
  const statKey = (['hp', 'attack', 'defense', 'speed'] as const)[Math.floor(Math.random() * 4)];
  // En cas d'égalité p1 gagne par convention
  const winner = p1[statKey] >= p2[statKey] ? p1 : p2;
  const loser  = winner === p1 ? p2 : p1;
  return {
    type: 'stat_compare',
    question: `Lequel a la plus haute ${STAT_LABELS[statKey]} ?`,
    subtitle: statKey, // le composant l'utilise pour afficher les valeurs
    pokemon: winner,
    extraPokemon: [loser],
    answer: winner.nameFr,
    mode: 'click',
  };
}

function generateTrueFalse(pokemon: Pokemon): Exercise {
  const isTrue = Math.random() > 0.5;
  let shownType: string;
  if (isTrue) {
    shownType = pokemon.types[0];
  } else {
    const allTypes = Object.keys(TYPE_COLORS);
    const wrong = allTypes.filter((t) => !pokemon.types.includes(t));
    shownType = wrong[Math.floor(Math.random() * wrong.length)];
  }
  const label = TYPE_LABELS_FR[shownType] ?? shownType;
  return {
    type: 'true_false',
    question: `${pokemon.nameFr} est de type ${label}`,
    subtitle: shownType,
    pokemon,
    answer: isTrue ? 'vrai' : 'faux',
    choices: ['vrai', 'faux'],
    mode: 'click',
  };
}

function generateMatchPairs(pool: Pokemon[]): Exercise {
  const selected = pickRandom(pool, 4);
  return {
    type: 'match_pairs',
    question: 'Associe chaque Pokémon à son nom !',
    pokemon: selected[0],
    extraPokemon: selected.slice(1),
    answer: 'all',
    mode: 'click',
  };
}
