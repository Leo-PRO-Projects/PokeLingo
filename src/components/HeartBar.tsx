import { Heart } from 'lucide-react';
import { MAX_HEARTS } from '../store/useGameStore';

interface HeartBarProps {
  hearts: number;
}

export function HeartBar({ hearts }: HeartBarProps) {
  return (
    <div className="flex gap-1 items-center">
      {Array.from({ length: MAX_HEARTS }).map((_, i) => (
        <Heart
          key={i}
          size={22}
          fill={i < hearts ? '#ef4444' : 'transparent'}
          color={i < hearts ? '#ef4444' : '#d1d5db'}
          className={`transition-all duration-300 ${i < hearts ? 'opacity-100' : 'opacity-40'}`}
        />
      ))}
    </div>
  );
}
