export interface Pokemon {
  id: number;
  name: string;
  nameFr: string;
  types: string[];
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  moves: string[];
  sprite: string;
  spriteHD: string;
}

export interface GameState {
  xp: number;
  hearts: number;
  streak: number;
  level: number;
  pool: Pokemon[];
  discovered: number[];
  bestStreak: number;
  totalCorrect: number;
  lastHeartRegen: number;
}

export type ExerciseType =
  | "who_is"
  | "type_qcm"
  | "type_write"
  | "attack_qcm"
  | "stat_qcm"
  | "name_scramble"
  | "stat_compare"
  | "true_false"
  | "match_pairs";

export interface Exercise {
  type: ExerciseType;
  question: string;
  subtitle?: string;
  pokemon: Pokemon;
  answer: string;
  choices?: string[];
  mode: "click" | "write";
  extraPokemon?: Pokemon[];
}

export interface SessionResult {
  correct: number;
  total: number;
  xpGained: number;
  newDiscovered: number[];
}

export const TYPE_COLORS: Record<string, string> = {
  fire: "#EF6C3E",
  water: "#5090D6",
  grass: "#5CA935",
  electric: "#F0C000",
  psychic: "#E83880",
  normal: "#9AA760",
  poison: "#A33EA1",
  rock: "#B69E31",
  ground: "#D97845",
  flying: "#89AAE3",
  bug: "#A8B820",
  ghost: "#705898",
  dragon: "#6F35FC",
  ice: "#98D8D8",
  fighting: "#C22E28",
  steel: "#B8B8D0",
  fairy: "#D685AD",
  dark: "#705848",
};

export const TYPE_LABELS_FR: Record<string, string> = {
  fire: "Feu",
  water: "Eau",
  grass: "Plante",
  electric: "Électrik",
  psychic: "Psy",
  normal: "Normal",
  poison: "Poison",
  rock: "Roche",
  ground: "Sol",
  flying: "Vol",
  bug: "Insecte",
  ghost: "Spectre",
  dragon: "Dragon",
  ice: "Glace",
  fighting: "Combat",
  steel: "Acier",
  fairy: "Fée",
  dark: "Ténèbres",
};

// Générations 1–5 : IDs 1–649
export const POKEMON_IDS: number[] = Array.from({ length: 649 }, (_, i) => i + 1);
