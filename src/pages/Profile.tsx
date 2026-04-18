import { useNavigate } from 'react-router-dom';
import { Zap, Medal, Flame, Trophy, CheckCircle, BookOpen, Gamepad2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useGameStore, XP_PER_LEVEL } from '../store/useGameStore';
import { XPBar } from '../components/XPBar';
import { HeartBar } from '../components/HeartBar';

interface Stat {
  label: string;
  value: string | number;
  color: string;
  Icon: LucideIcon;
  iconColor: string;
}

export function Profile() {
  const navigate = useNavigate();
  const { xp, hearts, streak, level, bestStreak, totalCorrect, discovered, pool } = useGameStore();

  const stats: Stat[] = [
    { label: 'XP Total',          value: xp,                              color: 'text-yellow-500',  Icon: Zap,          iconColor: '#eab308' },
    { label: 'Niveau',             value: level,                           color: 'text-blue-600',    Icon: Medal,        iconColor: '#2563eb' },
    { label: 'Streak actuel',      value: streak,                          color: 'text-orange-500',  Icon: Flame,        iconColor: '#f97316' },
    { label: 'Meilleur streak',    value: bestStreak,                      color: 'text-orange-400',  Icon: Trophy,       iconColor: '#fb923c' },
    { label: 'Bonnes réponses',    value: totalCorrect,                    color: 'text-green-600',   Icon: CheckCircle,  iconColor: '#16a34a' },
    { label: 'Pokémon découverts', value: `${discovered.length}/${pool.length}`, color: 'text-purple-600', Icon: BookOpen, iconColor: '#9333ea' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-lg mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-gray-700 transition-colors text-xl"
          >
            ←
          </button>
          <h1 className="text-xl font-black text-gray-900">Profil</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto w-full px-4 py-8 flex flex-col gap-6">
        {/* Avatar + level */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-full bg-yellow-50 border-2 border-yellow-400 flex items-center justify-center shadow-sm">
            <Gamepad2 size={40} color="#eab308" />
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-gray-900">Dresseur</p>
            <p className="text-gray-500 text-sm">Niveau {level} · {xp} XP</p>
          </div>
          <div className="w-full max-w-xs">
            <XPBar xp={xp} level={level} />
          </div>
        </div>

        {/* Hearts */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <span className="text-gray-500 text-sm">Vies actuelles</span>
          <HeartBar hearts={hearts} />
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map(({ label, value, color, Icon, iconColor }) => (
            <div key={label} className="bg-white border border-gray-200 rounded-xl p-4 text-center shadow-sm">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Icon size={16} color={iconColor} fill={label === 'Streak actuel' || label === 'Meilleur streak' ? iconColor : 'none'} />
                <p className={`text-2xl font-black ${color}`}>{value}</p>
              </div>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Progression bar */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-sm text-gray-500 mb-2">Progression vers le niveau {level + 1}</p>
          <div className="bg-gray-200 rounded-full h-4 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full transition-all duration-500"
              style={{ width: `${((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1 text-right">
            {xp % XP_PER_LEVEL}/{XP_PER_LEVEL} XP
          </p>
        </div>
      </div>
    </div>
  );
}
