import { useState } from 'react';
import type { Exercise } from '../../types/pokemon';
import { TYPE_COLORS, TYPE_LABELS_FR } from '../../types/pokemon';
import { PokemonSprite } from '../PokemonSprite';
import { Feedback } from '../Feedback';

interface TypeQCMProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  xpGained?: number;
}

export function TypeQCM({ exercise, onAnswer, onNext, xpGained }: TypeQCMProps) {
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
      <p className="text-2xl font-bold text-gray-800">{exercise.question}</p>

      <PokemonSprite src={exercise.pokemon.spriteHD} alt={exercise.pokemon.nameFr} size="lg" />

      <p className="text-xl font-bold capitalize text-yellow-600">{exercise.pokemon.nameFr}</p>

      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {exercise.choices?.map((choice) => {
          const color = TYPE_COLORS[choice] ?? '#888';
          const label = TYPE_LABELS_FR[choice] ?? choice;

          let borderStyle = '';
          if (answered) {
            if (choice === exercise.answer) borderStyle = 'ring-4 ring-green-400 scale-105';
            else if (choice === selected) borderStyle = 'ring-4 ring-red-400 animate-shake opacity-75';
            else borderStyle = 'opacity-40';
          }

          return (
            <button
              key={choice}
              onClick={() => handleSelect(choice)}
              disabled={answered}
              className={`
                rounded-xl px-4 py-3 font-bold text-white uppercase tracking-wide
                transition-all duration-150 cursor-pointer disabled:cursor-default
                ${borderStyle}
              `}
              style={{
                backgroundColor: color,
                textShadow: '0 1px 3px rgba(0,0,0,0.3)',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {answered && (
        <Feedback
          correct={correct}
          correctAnswer={TYPE_LABELS_FR[exercise.answer] ?? exercise.answer}
          xpGained={correct ? xpGained : undefined}
          onNext={onNext}
        />
      )}
    </div>
  );
}
