import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { ExercisePage } from './pages/Exercise';
import { Result } from './pages/Result';
import { GameOver } from './pages/GameOver';
import { Pokedex } from './pages/Pokedex';
import { Profile } from './pages/Profile';
import { useGameStore } from './store/useGameStore';
import { pickRandom } from './utils/shuffle';
import type { Pokemon } from './types/pokemon';

const POOL_SIZE = 150;

function AppLoader() {
  const { setPool } = useGameStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Import dynamique : le JSON est un chunk séparé chargé en local (instantané)
    import('./data/pokemon.json').then((mod) => {
      const pool = pickRandom(mod.default as Pokemon[], POOL_SIZE);
      setPool(pool);
      setReady(true);
    });
  }, [setPool]);

  if (!ready) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-yellow-500 text-2xl font-black animate-pulse">
          Pokémon<span className="text-gray-900">Lingo</span>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/"         element={<Home />} />
      <Route path="/exercise" element={<ExercisePage />} />
      <Route path="/result"   element={<Result />} />
      <Route path="/gameover" element={<GameOver />} />
      <Route path="/pokedex"  element={<Pokedex />} />
      <Route path="/profile"  element={<Profile />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLoader />
    </BrowserRouter>
  );
}
