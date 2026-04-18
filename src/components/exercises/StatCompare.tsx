import { useState } from 'react';
import type { Exercise, Pokemon } from '../../types/pokemon';
import { Feedback } from '../Feedback';

interface StatCompareProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  xpGained?: number;
}

const STAT_LABELS: Record<string, string> = {
  hp: 'HP', attack: 'Attaque', defense: 'Défense', speed: 'Vitesse',
};

export function StatCompare({ exercise, onAnswer, onNext, xpGained }: StatCompareProps) {
  const statKey = (exercise.subtitle ?? 'hp') as keyof Pick<Pokemon, 'hp' | 'attack' | 'defense' | 'speed'>;
  const winner = exercise.pokemon;
  const loser = exercise.extraPokemon?.[0] ?? exercise.pokemon;

  // Ordre aléatoire fixé au montage
  const [pair] = useState<[Pokemon, Pokemon]>(() =>
    Math.random() > 0.5 ? [winner, loser] : [loser, winner]
  );

  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  const handleSelect = (pokemon: Pokemon) => {
    if (answered) return;
    setSelected(pokemon.nameFr);
    setAnswered(true);
    onAnswer(pokemon.nameFr === exercise.answer);
  };

  const correct = selected === exercise.answer;

  return (
    <div className="flex flex-col items-center gap-6 pb-32">
      <p className="text-2xl font-bold text-gray-800 text-center px-4">{exercise.question}</p>

      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {pair.map((pokemon) => {
          const isWinner = pokemon.nameFr === exercise.answer;
          const isSelected = selected === pokemon.nameFr;

          let cardStyle = 'border-gray-200 bg-white hover:border-gray-400 hover:shadow-md';
          if (answered) {
            if (isWinner) cardStyle = 'border-green-400 bg-green-50';
            else cardStyle = 'border-red-300 bg-red-50 opacity-70';
          }
          if (!answered && isSelected) cardStyle = 'border-blue-400 bg-blue-50 scale-105';

          return (
            <button
              key={pokemon.id}
              onClick={() => handleSelect(pokemon)}
              disabled={answered}
              className={`
                border-2 rounded-2xl p-4 flex flex-col items-center gap-2
                transition-all duration-150 cursor-pointer disabled:cursor-default shadow-sm
                ${cardStyle}
              `}
            >
              <img
                src={pokemon.spriteHD}
                alt={pokemon.nameFr}
                className="w-20 h-20 object-contain"
              />
              <p className="font-bold capitalize text-gray-800 text-sm">{pokemon.nameFr}</p>
              {answered && (
                <div className={`text-xl font-black ${isWinner ? 'text-green-600' : 'text-red-500'}`}>
                  {pokemon[statKey]}
                  <span className="text-xs font-normal text-gray-500 ml-1">{STAT_LABELS[statKey]}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <Feedback
          correct={correct}
          correctAnswer={`${exercise.answer} (${winner[statKey]} ${STAT_LABELS[statKey]})`}
          xpGained={correct ? xpGained : undefined}
          onNext={onNext}
        />
      )}
    </div>
  );
}
