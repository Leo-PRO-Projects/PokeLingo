interface PokemonSpriteProps {
  src: string;
  alt: string;
  silhouette?: boolean;
  size?: 'sm' | 'md' | 'lg';
  revealed?: boolean;
}

const sizeMap = {
  sm: 'w-16 h-16',
  md: 'w-28 h-28',
  lg: 'w-40 h-40',
};

export function PokemonSprite({ src, alt, silhouette = false, size = 'lg', revealed = false }: PokemonSpriteProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={`
        ${sizeMap[size]} object-contain
        ${silhouette && !revealed ? 'silhouette' : ''}
        ${revealed ? 'animate-reveal' : ''}
        transition-all duration-300
      `}
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
