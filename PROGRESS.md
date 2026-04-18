# PokémonLingo — Progression du projet

## Description

Application web d'apprentissage inspirée de Duolingo, dédiée à l'univers Pokémon.
L'utilisateur progresse à travers des exercices variés pour mémoriser les noms, types, attaques et statistiques des Pokémon. Les données sont récupérées en temps réel depuis **PokéAPI** (`https://pokeapi.co`), avec cache localStorage pour éviter les appels répétés.

---

## Stack technique

| Outil | Version | Rôle |
|---|---|---|
| React | 19 | Framework UI |
| TypeScript | 6 | Typage |
| Vite | 5 | Bundler (v5 imposé par Node 20.13) |
| Tailwind CSS | 4 | Styles utilitaires |
| React Router | 7 | Navigation SPA |
| Zustand | 5 | State global persisté (localStorage) |
| TanStack Query | 5 | Fetch + cache du pool Pokémon |

> **Note Node.js** : Vite 8 requiert Node ≥ 20.19. L'environnement tourne sur Node 20.13.1 — Vite est fixé à `^5.4.21` dans `package.json`.

---

## État d'avancement

### ✅ Terminé

#### Infrastructure
- [x] Projet Vite + React + TypeScript initialisé
- [x] Tailwind CSS v4 configuré via `@tailwindcss/vite`
- [x] React Router avec 6 routes
- [x] Zustand store persisté (`xp`, `hearts`, `streak`, `level`, `discovered`, `bestStreak`, `totalCorrect`)
- [x] TanStack Query pour le chargement du pool de 20 Pokémon aléatoires tirés aléatoirement
- [x] Animations CSS globales : `pop-in`, `shake`, `xp-float`, `reveal`, `silhouette`
- [x] `CLAUDE.md` avec règle de mise à jour du `PROGRESS.md` à chaque fin de prompt

#### API & Données
- [x] **Données pré-fetchées** : `scripts/fetch-all-pokemon.mjs` génère `src/data/pokemon.json` (649 Pokémon)
- [x] **Enrichissement FR** : `scripts/enrich-french.mjs` — 649 noms FR + 212 capacités FR depuis PokéAPI
- [x] **Zéro requête API au runtime** — JSON embarqué en chunk lazy (`pokemon-xxx.js`, 36KB gzip)
- [x] **150 Pokémon tirés aléatoirement** parmi les 649 au démarrage de l'app (instantané)
- [x] **Test headless validé** : 649/649 en 5.1s, 0 erreur
- [x] Typage complet : `Pokemon`, `GameState`, `Exercise`, `ExerciseType`, `SessionResult`
- [x] Constantes `TYPE_COLORS` et `TYPE_LABELS_FR` pour les 18 types

#### Système de jeu
- [x] **Vies** : 5 max, -1 par mauvaise réponse, régénération toutes les 30 min (timestamp persisté)
- [x] **XP** : +10 par bonne réponse, +5 bonus si streak ≥ 3
- [x] **Streak** : compteur de bonnes réponses consécutives, remis à 0 à chaque erreur
- [x] **Niveau** : calculé dynamiquement (100 XP par niveau)
- [x] **Sessions** de 10 questions avec récapitulatif

#### Exercices (9/9)
- [x] **WhoIs** (`who_is`) — silhouette noire, 4 choix, révélation couleur à la validation
- [x] **TypeQCM** (`type_qcm`) — QCM avec badges colorés par type
- [x] **TypeWrite** (`type_write`) — saisie libre, accepte le nom EN ou FR (insensible à la casse)
- [x] **AttackQCM** (`attack_qcm`) — 1 vraie attaque + 3 leurres issus d'autres Pokémon du pool
- [x] **StatQCM** (`stat_qcm`) — QCM avec 4 valeurs numériques proches
- [x] **NameScramble** (`name_scramble`) — lettres du nom FR mélangées à reconstituer
- [x] **StatCompare** (`stat_compare`) — 2 Pokémon côte à côte, cliquer celui qui a la plus haute stat ; valeurs révélées après réponse
- [x] **TrueFalse** (`true_false`) — affirmation de type "X est de type Y", boutons Vrai / Faux ; parfois vrai, parfois faux
- [x] **MatchPairs** (`match_pairs`) — associer 4 sprites à leurs noms par appariement clic ; pas de perte de vie sur mauvaise paire, compteur de progression

#### Composants UI
- [x] `HeartBar` — 5 cœurs avec opacité selon les vies restantes
- [x] `XPBar` — barre de progression XP avec niveau affiché
- [x] `PokemonSprite` — image avec mode silhouette + animation `reveal`
- [x] `TypeBadge` — badge coloré par type (FR + couleur officielle)
- [x] `Feedback` — bandeau bas d'écran vert/rouge avec bouton Suivant

#### Pages (6/6)
- [x] **Home** — stats joueur (XP, vies, streak), boutons Jouer / Pokédex / Profil
- [x] **Exercise** — barre de progression session, top bar sticky, enchaînement des exercices
- [x] **Result** — récap session (score, XP gagné, nouveaux Pokémon découverts)
- [x] **GameOver** — écran mort avec stats et reset des vies
- [x] **Pokédex** — grille triée par ID, silhouette si non découvert, badges de type si découvert
- [x] **Profile** — statistiques complètes du joueur, barre de progression vers niveau suivant

#### Thème
- [x] **Thème Light** — fond `gray-50`, cards blanches avec `shadow-sm`, texte `gray-800/900`, accents `yellow-500/600`
- [x] **Animations battle** — `BattleEffect.tsx` : flash plein écran vert/rouge, particules Lucide (Star/Sparkles/Zap/X/AlertTriangle), Target spin + +XP flottant (succès), HeartCrack + vignette rouge + screen-shake (échec)
- [x] **Lucide React** — tous les emojis UI remplacés par des icônes Lucide (Heart, Flame, Trophy, Skull, CheckCircle, XCircle, Gamepad2, BookOpen, User, etc.)

---

### ⚠️ Connu / À surveiller

- Le générateur d'exercices peut répéter le même Pokémon dans une session (pas de dédoublonnage volontaire pour garder la variété).
- `TypeWrite` accepte le nom anglais ET français — à affiner si on veut forcer le FR.
- Le Pokédex affiche les sprites HD (`official-artwork`) pour les Pokémon découverts — peut être lent sur connexion faible (mis en cache navigateur après premier chargement).
- Pas de son pour l'instant (feedback correct/incorrect visuel uniquement, mais animations battle implémentées).
- Le premier lancement peut être long : 20 appels PokéAPI en parallèle (2 requêtes chacun = 40 requêtes). Tout est mis en cache localStorage ensuite.

---

### 🔲 Non implémenté (pistes futures)

- [x] **Test headless validé** : `test-import.mjs` — 20 Pokémon en 454ms, 0 erreur, ~3s estimé pour 150
- [ ] Sons feedback (correct / incorrect)
- [ ] Animations de transition entre questions
- [ ] Mode "Entraînement libre" (sans limite de vies)
- [ ] Statistiques par type de Pokémon dans le Profil
- [ ] Filtre Pokédex par génération / type
- [ ] Internationalisation complète (noms d'attaques en FR via `/move/{id}`)
- [ ] PWA / mode offline
- [ ] Leaderboard local (meilleurs scores)
- [x] ~~Ajouter Gen 2 et Gen 3 complètes~~ → Gen 1–5 complètes ajoutées

---

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build dans /dist
```
