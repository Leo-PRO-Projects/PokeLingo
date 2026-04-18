import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, BookOpen, User } from 'lucide-react';
import { useGameStore, MAX_HEARTS } from '../store/useGameStore';
import { HeartBar } from '../components/HeartBar';
import { XPBar } from '../components/XPBar';

export function Home() {
  const navigate = useNavigate();
  const { xp, hearts, streak, level, bestStreak, totalCorrect, discovered, pool, regenHearts } =
    useGameStore();

  useEffect(() => {
    regenHearts();
  }, [regenHearts]);

  const noHearts = hearts === 0;
  const noPool = pool.length === 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-10 gap-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-5xl font-black text-yellow-500 tracking-tight drop-shadow-sm">
          Pokémon<span className="text-gray-900">Lingo</span>
        </h1>
        <p className="text-gray-500 mt-2">Apprends les Pokémon en jouant !</p>
      </div>

      {/* Stats card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-sm flex flex-col gap-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-500 text-sm font-medium">Vies</span>
          <HeartBar hearts={hearts} />
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-gray-500 text-sm font-medium shrink-0">XP</span>
          <div className="flex-1">
            <XPBar xp={xp} level={level} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-gray-100">
          <div className="text-center">
            <p className="text-2xl font-black text-orange-500 flex items-center justify-center gap-1">
              <Flame size={20} fill="#f97316" color="#f97316" />
              {streak}
            </p>
            <p className="text-xs text-gray-400 mt-1">Streak</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-yellow-500">{bestStreak}</p>
            <p className="text-xs text-gray-400 mt-1">Meilleur</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-green-600">{discovered.length}</p>
            <p className="text-xs text-gray-400 mt-1">Découverts</p>
          </div>
        </div>
      </div>

      {/* Main action */}
      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={() => navigate('/exercise')}
          disabled={noHearts || noPool}
          className="
            w-full bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 disabled:cursor-not-allowed
            text-gray-900 font-black text-xl px-8 py-4 rounded-2xl
            shadow-md hover:shadow-yellow-300/50
            transition-all hover:scale-105 active:scale-95
          "
        >
          {noPool ? 'Chargement...' : noHearts ? 'Plus de vies !' : '▶  Jouer'}
        </button>

        {noHearts && (
          <p className="text-center text-sm text-gray-400">
            Les vies se régénèrent toutes les 30 min. ({MAX_HEARTS} max)
          </p>
        )}

        <button
          onClick={() => navigate('/pokedex')}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-lg px-8 py-3 rounded-2xl border border-gray-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <BookOpen size={20} />
          Pokédex ({discovered.length}/{pool.length || '...'})
        </button>

        <button
          onClick={() => navigate('/profile')}
          className="w-full bg-white hover:bg-gray-50 text-gray-700 font-bold px-8 py-3 rounded-2xl border border-gray-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <User size={20} />
          Profil
        </button>
      </div>

      {/* XP total */}
      <p className="text-gray-400 text-sm">{totalCorrect} bonnes réponses · {xp} XP total</p>
    </div>
  );
}
