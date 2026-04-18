import { useState, useRef } from 'react';
import type { Exercise } from '../../types/pokemon';
import { TYPE_LABELS_FR } from '../../types/pokemon';
import { PokemonSprite } from '../PokemonSprite';
import { Feedback } from '../Feedback';

interface TypeWriteProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  xpGained?: number;
}

export function TypeWrite({ exercise, onAnswer, onNext, xpGained }: TypeWriteProps) {
  const [input, setInput] = useState('');
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answered || !input.trim()) return;
    const isCorrect =
      input.trim().toLowerCase() === exercise.answer.toLowerCase() ||
      input.trim().toLowerCase() === (TYPE_LABELS_FR[exercise.answer] ?? '').toLowerCase();
    setCorrect(isCorrect);
    setAnswered(true);
    onAnswer(isCorrect);
  };

  return (
    <div className="flex flex-col items-center gap-6 pb-32">
      <p className="text-2xl font-bold text-gray-800">{exercise.question}</p>

      <PokemonSprite src={exercise.pokemon.spriteHD} alt={exercise.pokemon.nameFr} size="lg" />

      <p className="text-xl font-bold capitalize text-yellow-600">{exercise.pokemon.nameFr}</p>

      <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4 w-full max-w-xs">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={answered}
          placeholder="Tapez le type..."
          autoFocus
          className="w-full bg-white border-2 border-gray-300 focus:border-blue-400 rounded-xl px-4 py-3 text-gray-900 text-center text-lg outline-none transition-colors disabled:opacity-60 shadow-sm"
        />
        <button
          type="submit"
          disabled={answered || !input.trim()}
          className="w-full bg-blue-500 hover:bg-blue-400 disabled:opacity-40 text-white font-bold px-6 py-3 rounded-xl transition-all active:scale-95 shadow-sm"
        >
          Valider
        </button>
      </form>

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
