import { useState } from 'react';
import type { Exercise } from '../../types/pokemon';
import { PokemonSprite } from '../PokemonSprite';
import { Feedback } from '../Feedback';

interface WhoIsProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  xpGained?: number;
}

export function WhoIs({ exercise, onAnswer, onNext, xpGained }: WhoIsProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  const handleSelect = (choice: string) => {
    if (answered) return;
    setSelected(choice);
    setAnswered(true);
    onAnswer(choice === exercise.answer);
  };

  const correct = selected === exercise.answer;

  return (
    <div className="flex flex-col items-center gap-6 pb-32">
      <p className="text-2xl font-bold text-gray-800">Qui est ce Pokémon ?</p>

      <div className="transition-all duration-300">
        <PokemonSprite
          src={exercise.pokemon.sprite}
          alt={exercise.pokemon.nameFr}
          silhouette={!answered}
          revealed={answered && correct}
          size="lg"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {exercise.choices?.map((choice) => {
          let style = 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50 hover:border-gray-400';
          if (answered) {
            if (choice === exercise.answer) {
              style = 'bg-green-500 border-green-500 text-white scale-105';
            } else if (choice === selected) {
              style = 'bg-red-500 border-red-500 text-white animate-shake';
            } else {
              style = 'bg-white border-gray-200 text-gray-400 opacity-50';
            }
          }

          return (
            <button
              key={choice}
              onClick={() => handleSelect(choice)}
              disabled={answered}
              className={`
                border-2 rounded-xl px-4 py-3 font-bold capitalize
                transition-all duration-150 cursor-pointer disabled:cursor-default
                ${style}
              `}
            >
              {choice}
            </button>
          );
        })}
      </div>

      {answered && (
        <Feedback
          correct={correct}
          correctAnswer={exercise.answer}
          xpGained={correct ? xpGained : undefined}
          onNext={onNext}
        />
      )}
    </div>
  );
}
