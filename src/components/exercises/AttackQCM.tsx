import { useState } from 'react';
import type { Exercise } from '../../types/pokemon';
import { PokemonSprite } from '../PokemonSprite';
import { Feedback } from '../Feedback';

interface AttackQCMProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  xpGained?: number;
}

export function AttackQCM({ exercise, onAnswer, onNext, xpGained }: AttackQCMProps) {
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
      <p className="text-2xl font-bold text-gray-800 text-center px-4">{exercise.question}</p>

      <PokemonSprite src={exercise.pokemon.spriteHD} alt={exercise.pokemon.nameFr} size="lg" />

      <p className="text-xl font-bold capitalize text-yellow-600">{exercise.pokemon.nameFr}</p>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        {exercise.choices?.map((choice) => {
          let style = 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50 hover:border-gray-400';
          if (answered) {
            if (choice === exercise.answer) style = 'bg-green-500 border-green-500 text-white scale-105';
            else if (choice === selected) style = 'bg-red-500 border-red-500 text-white animate-shake';
            else style = 'bg-white border-gray-200 text-gray-400 opacity-50';
          }

          return (
            <button
              key={choice}
              onClick={() => handleSelect(choice)}
              disabled={answered}
              className={`
                border-2 rounded-xl px-4 py-3 font-medium capitalize text-left
                transition-all duration-150 cursor-pointer disabled:cursor-default shadow-sm
                ${style}
              `}
            >
              {choice.replace(/-/g, ' ')}
            </button>
          );
        })}
      </div>

      {answered && (
        <Feedback
          correct={correct}
          correctAnswer={exercise.answer.replace(/-/g, ' ')}
          xpGained={correct ? xpGained : undefined}
          onNext={onNext}
        />
      )}
    </div>
  );
}
