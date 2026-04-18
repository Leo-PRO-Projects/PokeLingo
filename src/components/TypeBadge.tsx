import { TYPE_COLORS, TYPE_LABELS_FR } from '../types/pokemon';

interface TypeBadgeProps {
  type: string;
  size?: 'sm' | 'md';
}

export function TypeBadge({ type, size = 'md' }: TypeBadgeProps) {
  const color = TYPE_COLORS[type] ?? '#888';
  const label = TYPE_LABELS_FR[type] ?? type;

  return (
    <span
      className={`
        inline-block font-bold rounded-full uppercase tracking-wide
        ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}
      `}
      style={{ backgroundColor: color, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
    >
      {label}
    </span>
  );
}
