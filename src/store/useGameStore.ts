import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Pokemon, SessionResult } from '../types/pokemon';

const MAX_HEARTS = 5;
const REGEN_INTERVAL_MS = 30 * 60 * 1000; // 30 min
const XP_PER_CORRECT = 10;
const XP_STREAK_BONUS = 5;
const XP_PER_LEVEL = 100;

interface GameStore {
  xp: number;
  hearts: number;
  streak: number;
  level: number;
  pool: Pokemon[];
  discovered: number[];
  bestStreak: number;
  totalCorrect: number;
  lastHeartRegen: number;

  // Session state (not persisted)
  sessionResults: SessionResult | null;

  setPool: (pool: Pokemon[]) => void;
  correctAnswer: (pokemonId: number) => void;
  wrongAnswer: () => void;
  regenHearts: () => void;
  addDiscovered: (id: number) => void;
  setSessionResults: (r: SessionResult | null) => void;
  resetHearts: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      xp: 0,
      hearts: MAX_HEARTS,
      streak: 0,
      level: 1,
      pool: [],
      discovered: [],
      bestStreak: 0,
      totalCorrect: 0,
      lastHeartRegen: Date.now(),
      sessionResults: null,

      setPool: (pool) => set({ pool }),

      correctAnswer: (pokemonId) => {
        const { xp, streak, bestStreak, totalCorrect, discovered } = get();
        const newStreak = streak + 1;
        const bonus = newStreak >= 3 ? XP_STREAK_BONUS : 0;
        const gained = XP_PER_CORRECT + bonus;
        const newXp = xp + gained;
        const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;
        const newDiscovered = discovered.includes(pokemonId)
          ? discovered
          : [...discovered, pokemonId];

        set({
          xp: newXp,
          streak: newStreak,
          level: newLevel,
          bestStreak: Math.max(bestStreak, newStreak),
          totalCorrect: totalCorrect + 1,
          discovered: newDiscovered,
        });
      },

      wrongAnswer: () => {
        const { hearts } = get();
        set({
          hearts: Math.max(0, hearts - 1),
          streak: 0,
        });
      },

      regenHearts: () => {
        const { hearts, lastHeartRegen } = get();
        if (hearts >= MAX_HEARTS) return;
        const now = Date.now();
        const elapsed = now - lastHeartRegen;
        const regenCount = Math.floor(elapsed / REGEN_INTERVAL_MS);
        if (regenCount > 0) {
          set({
            hearts: Math.min(MAX_HEARTS, hearts + regenCount),
            lastHeartRegen: lastHeartRegen + regenCount * REGEN_INTERVAL_MS,
          });
        }
      },

      addDiscovered: (id) => {
        const { discovered } = get();
        if (!discovered.includes(id)) {
          set({ discovered: [...discovered, id] });
        }
      },

      setSessionResults: (r) => set({ sessionResults: r }),

      resetHearts: () => set({ hearts: MAX_HEARTS }),
    }),
    {
      name: 'pokelingo-game',
      partialize: (state) => ({
        xp: state.xp,
        hearts: state.hearts,
        streak: state.streak,
        level: state.level,
        discovered: state.discovered,
        bestStreak: state.bestStreak,
        totalCorrect: state.totalCorrect,
        lastHeartRegen: state.lastHeartRegen,
      }),
    }
  )
);

export { MAX_HEARTS, XP_PER_LEVEL };
