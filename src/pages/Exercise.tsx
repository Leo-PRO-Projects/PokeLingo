import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, X as CloseIcon } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { generateExercise } from '../utils/generateExercise';
import type { Exercise } from '../types/pokemon';
import { WhoIs } from '../components/exercises/WhoIs';
import { TypeQCM } from '../components/exercises/TypeQCM';
import { TypeWrite } from '../components/exercises/TypeWrite';
import { AttackQCM } from '../components/exercises/AttackQCM';
import { StatQCM } from '../components/exercises/StatQCM';
import { NameScramble } from '../components/exercises/NameScramble';
import { StatCompare } from '../components/exercises/StatCompare';
import { TrueFalse } from '../components/exercises/TrueFalse';
import { MatchPairs } from '../components/exercises/MatchPairs';
import { HeartBar } from '../components/HeartBar';
import { XPBar } from '../components/XPBar';

const SESSION_LENGTH = 10;

export function ExercisePage() {
  const navigate = useNavigate();
  const { pool, hearts, xp, level, streak, correctAnswer, wrongAnswer, setSessionResults } =
    useGameStore();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [exercise, setExercise] = useState<Exercise>(() => generateExercise(pool));
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionXpGained, setSessionXpGained] = useState(0);
  const [sessionNewDiscovered, setSessionNewDiscovered] = useState<number[]>([]);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [xpThisQuestion, setXpThisQuestion] = useState(0);

  const handleAnswer = useCallback(
    (correct: boolean) => {
      if (answered !== null) return;
      setAnswered(correct);

      if (correct) {
        const xpBefore = useGameStore.getState().xp;
        correctAnswer(exercise.pokemon.id);
        const xpAfter = useGameStore.getState().xp;
        const gained = xpAfter - xpBefore;
        setXpThisQuestion(gained);
        setSessionCorrect((c) => c + 1);
        setSessionXpGained((x) => x + gained);
        const alreadyDiscovered = useGameStore.getState().discovered.includes(exercise.pokemon.id);
        if (!alreadyDiscovered) {
          setSessionNewDiscovered((d) =>
            d.includes(exercise.pokemon.id) ? d : [...d, exercise.pokemon.id]
          );
        }
      } else {
        wrongAnswer();
        setXpThisQuestion(0);
      }
    },
    [answered, exercise, correctAnswer, wrongAnswer]
  );

  const handleNext = useCallback(() => {
    const currentHearts = useGameStore.getState().hearts;

    if (currentHearts === 0) {
      navigate('/gameover');
      return;
    }

    const nextIndex = questionIndex + 1;

    if (nextIndex >= SESSION_LENGTH) {
      setSessionResults({
        correct: sessionCorrect,
        total: SESSION_LENGTH,
        xpGained: sessionXpGained,
        newDiscovered: sessionNewDiscovered,
      });
      navigate('/result');
      return;
    }

    setQuestionIndex(nextIndex);
    setExercise(generateExercise(pool));
    setAnswered(null);
    setXpThisQuestion(0);
  }, [
    questionIndex,
    sessionCorrect,
    sessionXpGained,
    sessionNewDiscovered,
    pool,
    navigate,
    setSessionResults,
  ]);

  if (pool.length === 0) {
    navigate('/');
    return null;
  }

  const exerciseComponents = {
    who_is: WhoIs,
    type_qcm: TypeQCM,
    type_write: TypeWrite,
    attack_qcm: AttackQCM,
    stat_qcm: StatQCM,
    name_scramble: NameScramble,
    stat_compare: StatCompare,
    true_false: TrueFalse,
    match_pairs: MatchPairs,
  };

  const ExerciseComp = exerciseComponents[exercise.type];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-lg mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-gray-700 transition-colors"
          >
            <CloseIcon size={22} />
          </button>
          <div className="flex-1 bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-full bg-yellow-400 rounded-full transition-all duration-500"
              style={{ width: `${(questionIndex / SESSION_LENGTH) * 100}%` }}
            />
          </div>
          <span className="text-gray-500 text-sm whitespace-nowrap">
            {questionIndex + 1}/{SESSION_LENGTH}
          </span>
          <HeartBar hearts={hearts} />
        </div>
        <div className="max-w-lg mx-auto mt-2">
          <XPBar xp={xp} level={level} />
        </div>
        {streak >= 3 && (
          <p className="text-center text-orange-500 text-xs font-bold mt-1 flex items-center justify-center gap-1">
            <Flame size={14} fill="#f97316" color="#f97316" />
            Streak ×{streak} — Bonus XP actif !
          </p>
        )}
      </div>

      {/* Exercise */}
      <div className="flex-1 max-w-lg mx-auto w-full px-4 pt-8">
        <ExerciseComp
          key={questionIndex}
          exercise={exercise}
          onAnswer={handleAnswer}
          onNext={handleNext}
          xpGained={xpThisQuestion > 0 ? xpThisQuestion : undefined}
        />
      </div>
    </div>
  );
}
