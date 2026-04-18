import { CheckCircle, XCircle } from 'lucide-react';
import { BattleEffect } from './BattleEffect';

interface FeedbackProps {
  correct: boolean;
  correctAnswer: string;
  xpGained?: number;
  onNext: () => void;
}

export function Feedback({ correct, correctAnswer, xpGained, onNext }: FeedbackProps) {
  return (
    <>
      <BattleEffect correct={correct} xpGained={xpGained} />
      <div
        className={`
          fixed bottom-0 left-0 right-0 z-50
          ${correct ? 'bg-green-500/95' : 'bg-red-500/95'}
          backdrop-blur-sm border-t-2
          ${correct ? 'border-green-400' : 'border-red-400'}
          animate-pop-in
        `}
      >
        <div className="max-w-lg mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {correct
              ? <CheckCircle size={28} color="#fff" fill="#22c55e" strokeWidth={2} />
              : <XCircle    size={28} color="#fff" fill="#ef4444" strokeWidth={2} />
            }
            <div>
              <p className="text-xl font-bold text-white">
                {correct ? 'Bonne réponse !' : 'Mauvaise réponse'}
              </p>
              {!correct && (
                <p className="text-white/90 text-sm mt-0.5">
                  Réponse : <span className="font-bold capitalize">{correctAnswer}</span>
                </p>
              )}
              {correct && xpGained !== undefined && (
                <p className="text-white/90 text-sm mt-0.5">+{xpGained} XP</p>
              )}
            </div>
          </div>
          <button
            onClick={onNext}
            className="bg-white text-gray-900 font-bold px-6 py-3 rounded-xl hover:scale-105 active:scale-95 transition-transform shadow-lg"
          >
            Suivant →
          </button>
        </div>
      </div>
    </>
  );
}
