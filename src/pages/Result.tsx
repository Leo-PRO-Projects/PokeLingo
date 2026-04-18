import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';
import { useEffect } from 'react';
import { Trophy, Star, ThumbsUp, TrendingUp, Home as HomeIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Grade {
  Icon: LucideIcon;
  iconColor: string;
  label: string;
  color: string;
}

export function Result() {
  const navigate = useNavigate();
  const { sessionResults, setSessionResults, pool } = useGameStore();

  useEffect(() => {
    if (!sessionResults) navigate('/');
  }, [sessionResults, navigate]);

  if (!sessionResults) return null;

  const { correct, total, xpGained, newDiscovered } = sessionResults;
  const pct = Math.round((correct / total) * 100);

  const grade: Grade =
    pct === 100 ? { Icon: Trophy,     iconColor: '#eab308', label: 'Parfait !',   color: 'text-yellow-500' }
    : pct >= 80 ? { Icon: Star,       iconColor: '#16a34a', label: 'Excellent !', color: 'text-green-600'  }
    : pct >= 60 ? { Icon: ThumbsUp,   iconColor: '#2563eb', label: 'Bien joué !', color: 'text-blue-600'   }
    :             { Icon: TrendingUp, iconColor: '#f97316', label: 'Continue !',  color: 'text-orange-500' };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 gap-8 bg-gray-50">
      <div className="text-center">
        <div className="flex justify-center mb-3">
          <grade.Icon size={72} color={grade.iconColor} fill={pct >= 80 ? grade.iconColor : 'none'} strokeWidth={1.5} />
        </div>
        <h1 className={`text-4xl font-black ${grade.color}`}>{grade.label}</h1>
        <p className="text-gray-500 mt-2">Session terminée</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-sm flex flex-col gap-4 shadow-sm">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-3xl font-black text-green-600">{correct}/{total}</p>
            <p className="text-xs text-gray-400 mt-1">Bonnes rép.</p>
          </div>
          <div>
            <p className="text-3xl font-black text-yellow-500">+{xpGained}</p>
            <p className="text-xs text-gray-400 mt-1">XP gagnés</p>
          </div>
          <div>
            <p className="text-3xl font-black text-purple-600">{newDiscovered.length}</p>
            <p className="text-xs text-gray-400 mt-1">Nouveaux</p>
          </div>
        </div>

        {newDiscovered.length > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-500 mb-2">Pokémon découverts :</p>
            <div className="flex flex-wrap gap-2">
              {newDiscovered.map((id) => {
                const poke = pool.find((p) => p.id === id);
                return poke ? (
                  <div key={id} className="flex flex-col items-center">
                    <img src={poke.sprite} alt={poke.nameFr} className="w-12 h-12 object-contain" />
                    <span className="text-xs text-gray-500 capitalize">{poke.nameFr}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          onClick={() => {
            setSessionResults(null);
            navigate('/exercise');
          }}
          className="w-full bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-black text-xl px-8 py-4 rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95"
        >
          ▶  Rejouer
        </button>
        <button
          onClick={() => {
            setSessionResults(null);
            navigate('/');
          }}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-8 py-3 rounded-2xl border border-gray-200 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
        >
          <HomeIcon size={18} />
          Accueil
        </button>
      </div>
    </div>
  );
}
