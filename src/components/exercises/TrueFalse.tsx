import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { Exercise } from '../../types/pokemon';
import { TYPE_COLORS, TYPE_LABELS_FR } from '../../types/pokemon';
import { PokemonSprite } from '../PokemonSprite';
import { Feedback } from '../Feedback';

interface TrueFalseProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  xpGained?: number;
}

export function TrueFalse({ exercise, onAnswer, onNext, xpGained }: TrueFalseProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  const shownType = exercise.subtitle ?? '';
  const typeColor = TYPE_COLORS[shownType];
  const typeLabel = TYPE_LABELS_FR[shownType] ?? shownType;

  const handleSelect = (choice: 'vrai' | 'faux') => {
    if (answered) return;
    setSelected(choice);
    setAnswered(true);
    onAnswer(choice === exercise.answer);
  };

  const correct = selected === exercise.answer;

  const buttonBase = 'flex-1 rounded-2xl py-5 text-xl font-black transition-all duration-150 cursor-pointer disabled:cursor-default border-2';

  const vraiStyle = () => {
    if (!answered) return 'bg-white border-gray-200 text-gray-800 hover:bg-green-50 hover:border-green-400 hover:text-green-700';
    if (exercise.answer === 'vrai') return 'bg-green-500 border-green-500 text-white scale-105';
    if (selected === 'vrai') return 'bg-red-500 border-red-500 text-white animate-shake';
    return 'bg-white border-gray-200 text-gray-400 opacity-50';
  };

  const fauxStyle = () => {
    if (!answered) return 'bg-white border-gray-200 text-gray-800 hover:bg-red-50 hover:border-red-400 hover:text-red-700';
    if (exercise.answer === 'faux') return 'bg-green-500 border-green-500 text-white scale-105';
    if (selected === 'faux') return 'bg-red-500 border-red-500 text-white animate-shake';
    return 'bg-white border-gray-200 text-gray-400 opacity-50';
  };

  return (
    <div className="flex flex-col items-center gap-6 pb-32">
      <p className="text-gray-500 text-sm font-medium uppercase tracking-wide">Vrai ou Faux ?</p>

      <PokemonSprite src={exercise.pokemon.spriteHD} alt={exercise.pokemon.nameFr} size="lg" />

      {/* Affirmation */}
      <div className="bg-white border border-gray-200 rounded-2xl px-6 py-4 text-center shadow-sm w-full max-w-xs">
        <p className="text-lg font-bold text-gray-800">
          <span className="text-yellow-600 capitalize">{exercise.pokemon.nameFr}</span>
          {' '}est de type{' '}
          <span
            className="inline-block px-2 py-0.5 rounded-full text-white text-sm font-bold"
            style={{ backgroundColor: typeColor, textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
          >
            {typeLabel}
          </span>
        </p>
      </div>

      {/* Boutons Vrai / Faux */}
      <div className="flex gap-3 w-full max-w-xs">
        <button
          onClick={() => handleSelect('vrai')}
          disabled={answered}
          className={`${buttonBase} ${vraiStyle()}`}
        >
          <Check size={20} className="inline mr-1.5 -mt-0.5" />Vrai
        </button>
        <button
          onClick={() => handleSelect('faux')}
          disabled={answered}
          className={`${buttonBase} ${fauxStyle()}`}
        >
          <X size={20} className="inline mr-1.5 -mt-0.5" />Faux
        </button>
      </div>

      {answered && (
        <Feedback
          correct={correct}
          correctAnswer={
            exercise.answer === 'vrai'
              ? `Oui, ${exercise.pokemon.nameFr} est bien de type ${typeLabel}`
              : `Non, ${exercise.pokemon.nameFr} n'est pas de type ${typeLabel}`
          }
          xpGained={correct ? xpGained : undefined}
          onNext={onNext}
        />
      )}
    </div>
  );
}
