import { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Star, Sparkles, Zap, X, AlertTriangle, HeartCrack, Target } from 'lucide-react';

interface BattleEffectProps {
  correct: boolean;
  xpGained?: number;
}

interface Particle {
  id: number;
  dx: string;
  dy: string;
  Icon: LucideIcon;
  color: string;
  x: number;
  y: number;
}

const CORRECT_ICONS: { Icon: LucideIcon; color: string }[] = [
  { Icon: Star,     color: '#facc15' },
  { Icon: Sparkles, color: '#fde68a' },
  { Icon: Zap,      color: '#fbbf24' },
  { Icon: Star,     color: '#fff' },
  { Icon: Sparkles, color: '#a3e635' },
];

const WRONG_ICONS: { Icon: LucideIcon; color: string }[] = [
  { Icon: X,             color: '#fff' },
  { Icon: AlertTriangle, color: '#fca5a5' },
  { Icon: X,             color: '#fecaca' },
  { Icon: AlertTriangle, color: '#fff' },
];

function makeParticles(count: number, correct: boolean): Particle[] {
  const icons = correct ? CORRECT_ICONS : WRONG_ICONS;
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI + Math.random() * 0.5;
    const dist  = 80 + Math.random() * 100;
    const { Icon, color } = icons[i % icons.length];
    return {
      id:    i,
      dx:    `${Math.round(Math.cos(angle) * dist)}px`,
      dy:    `${Math.round(Math.sin(angle) * dist)}px`,
      Icon,
      color,
      x:     40 + Math.random() * 20,
      y:     40 + Math.random() * 20,
    };
  });
}

export function BattleEffect({ correct, xpGained }: BattleEffectProps) {
  const [visible, setVisible] = useState(true);
  const [particles] = useState(() => makeParticles(correct ? 10 : 6, correct));

  useEffect(() => {
    if (!correct) {
      const root = document.getElementById('root');
      if (root) {
        root.classList.add('animate-screen-shake');
        const cleanup = () => root.classList.remove('animate-screen-shake');
        root.addEventListener('animationend', cleanup, { once: true });
      }
    }
    const timer = setTimeout(() => setVisible(false), correct ? 900 : 750);
    return () => clearTimeout(timer);
  }, [correct]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-60 overflow-hidden"
      aria-hidden="true"
    >
      {/* Full-screen flash */}
      <div
        className={correct ? 'animate-flash-correct' : 'animate-flash-wrong'}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: correct ? '#22c55e' : '#ef4444',
        }}
      />

      {/* Particles */}
      {particles.map(p => (
        <span
          key={p.id}
          className="absolute animate-particle"
          style={{
            left:    `${p.x}%`,
            top:     `${p.y}%`,
            '--dx':  p.dx,
            '--dy':  p.dy,
          } as React.CSSProperties}
        >
          <p.Icon size={24} color={p.color} fill={p.color} strokeWidth={1} />
        </span>
      ))}

      {/* Pokéball spin on correct */}
      {correct && (
        <span
          className="absolute animate-pokeball"
          style={{ left: '50%', top: '35%', transform: 'translate(-50%, -50%)' }}
        >
          <Target size={56} color="#fff" strokeWidth={2} />
        </span>
      )}

      {/* Floating +XP on correct */}
      {correct && xpGained !== undefined && (
        <span
          className="absolute animate-xp-rise font-black text-yellow-400 text-3xl select-none drop-shadow-lg"
          style={{
            left: '50%',
            top: '45%',
            transform: 'translateX(-50%)',
            textShadow: '0 2px 8px rgba(0,0,0,0.4)',
          }}
        >
          +{xpGained} XP
        </span>
      )}

      {/* Broken heart on wrong */}
      {!correct && (
        <span
          className="absolute animate-heart-break"
          style={{ left: '50%', top: '35%', transform: 'translate(-50%, -50%)' }}
        >
          <HeartCrack size={56} color="#fff" fill="#fca5a5" strokeWidth={1.5} />
        </span>
      )}

      {/* Red vignette on wrong */}
      {!correct && (
        <div
          className="absolute inset-0 animate-flash-wrong"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(239,68,68,0.6) 100%)',
          }}
        />
      )}
    </div>
  );
}
