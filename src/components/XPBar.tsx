import { XP_PER_LEVEL } from '../store/useGameStore';

interface XPBarProps {
  xp: number;
  level: number;
}

export function XPBar({ xp, level }: XPBarProps) {
  const xpInLevel = xp % XP_PER_LEVEL;
  const pct = (xpInLevel / XP_PER_LEVEL) * 100;

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-bold text-yellow-600 whitespace-nowrap">Niv. {level}</span>
      <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden min-w-[80px]">
        <div
          className="h-full bg-yellow-400 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap">{xpInLevel}/{XP_PER_LEVEL} XP</span>
    </div>
  );
}
