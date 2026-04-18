import { useNavigate } from 'react-router-dom';
import { Skull, RefreshCw, Home as HomeIcon, Flame } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

const REGEN_MINUTES = 30;

export function GameOver() {
  const navigate = useNavigate();
  const { resetHearts, xp, bestStreak } = useGameStore();

  const handleReset = () => {
    resetHearts();
    navigate('/');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 gap-8 bg-gray-50">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <Skull size={80} color="#ef4444" strokeWidth={1.5} />
        </div>
        <h1 className="text-4xl font-black text-red-500">Game Over</h1>
        <p className="text-gray-500 mt-2">Tu n'as plus de vies</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-sm text-center shadow-sm">
        <p className="text-gray-500 text-sm mb-4">
          Les vies se régénèrent automatiquement toutes les {REGEN_MINUTES} minutes.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-2xl font-black text-yellow-500">{xp}</p>
            <p className="text-xs text-gray-400">XP total</p>
          </div>
          <div>
            <p className="text-2xl font-black text-orange-500 flex items-center justify-center gap-1">
              <Flame size={20} fill="#f97316" color="#f97316" />
              {bestStreak}
            </p>
            <p className="text-xs text-gray-400">Meilleur streak</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={handleReset}
          className="w-full bg-red-500 hover:bg-red-400 text-white font-black text-xl px-8 py-4 rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <RefreshCw size={20} />
          Recommencer (reset vies)
        </button>
        <button
          onClick={() => navigate('/')}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-8 py-3 rounded-2xl border border-gray-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <HomeIcon size={18} />
          Accueil
        </button>
      </div>
    </div>
  );
}
