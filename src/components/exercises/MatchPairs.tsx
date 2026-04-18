import { useState } from 'react';
import type { Exercise, Pokemon } from '../../types/pokemon';
import { Feedback } from '../Feedback';
import { shuffle } from '../../utils/shuffle';

interface MatchPairsProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  xpGained?: number;
}

export function MatchPairs({ exercise, onAnswer, onNext, xpGained }: MatchPairsProps) {
  const allPokemon = [exercise.pokemon, ...(exercise.extraPokemon ?? [])].slice(0, 4);

  // Ordre des sprites et des noms fixé au montage
  const [sprites] = useState<Pokemon[]>(() => shuffle(allPokemon));
  const [names]   = useState<string[]>(() => shuffle(allPokemon.map((p) => p.nameFr)));

  const [selectedSpriteId, setSelectedSpriteId] = useState<number | null>(null);
  const [matchedIds, setMatchedIds]   = useState<Set<number>>(new Set());
  const [matchedNames, setMatchedNames] = useState<Set<string>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<{ id: number; name: string } | null>(null);
  const [done, setDone] = useState(false);

  const handleSpriteClick = (id: number) => {
    if (matchedIds.has(id) || done) return;
    setSelectedSpriteId(id === selectedSpriteId ? null : id);
  };

  const handleNameClick = (name: string) => {
    if (matchedNames.has(name) || done || selectedSpriteId === null) return;

    const pokemon = allPokemon.find((p) => p.id === selectedSpriteId)!;

    if (pokemon.nameFr === name) {
      // Bonne paire
      const newIds   = new Set([...matchedIds, selectedSpriteId]);
      const newNames = new Set([...matchedNames, name]);
      setMatchedIds(newIds);
      setMatchedNames(newNames);
      setSelectedSpriteId(null);

      if (newIds.size === allPokemon.length) {
        setDone(true);
        onAnswer(true);
      }
    } else {
      // Mauvaise paire : flash rouge puis reset
      setWrongFlash({ id: selectedSpriteId, name });
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedSpriteId(null);
      }, 500);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 pb-32">
      <p className="text-2xl font-bold text-gray-800 text-center">{exercise.question}</p>

      {/* Compteur de paires */}
      <div className="flex gap-2">
        {allPokemon.map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${i < matchedIds.size ? 'bg-green-500 scale-110' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
        {/* Colonne gauche : sprites */}
        <div className="flex flex-col gap-3">
          {sprites.map((pokemon) => {
            const isMatched  = matchedIds.has(pokemon.id);
            const isSelected = selectedSpriteId === pokemon.id;
            const isWrong    = wrongFlash?.id === pokemon.id;

            let style = 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50';
            if (isMatched)  style = 'border-green-400 bg-green-50 cursor-default';
            if (isSelected) style = 'border-blue-500 bg-blue-100 scale-105 shadow-md';
            if (isWrong)    style = 'border-red-400 bg-red-50 animate-shake';

            return (
              <button
                key={pokemon.id}
                onClick={() => handleSpriteClick(pokemon.id)}
                disabled={isMatched || done}
                className={`border-2 rounded-xl p-2 flex items-center justify-center transition-all duration-150 shadow-sm disabled:cursor-default ${style}`}
              >
                <img src={pokemon.sprite} alt="" className="w-14 h-14 object-contain" />
                {isMatched && (
                  <span className="absolute text-green-500 text-xl">✓</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Colonne droite : noms */}
        <div className="flex flex-col gap-3">
          {names.map((name) => {
            const isMatched = matchedNames.has(name);
            const isWrong   = wrongFlash?.name === name;

            let style = 'border-gray-200 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50';
            if (isMatched) style = 'border-green-400 bg-green-50 text-green-700 cursor-default';
            if (isWrong)   style = 'border-red-400 bg-red-50 text-red-700 animate-shake';

            return (
              <button
                key={name}
                onClick={() => handleNameClick(name)}
                disabled={isMatched || done}
                className={`border-2 rounded-xl px-2 py-3 font-bold capitalize text-sm text-center transition-all duration-150 shadow-sm disabled:cursor-default h-[4.5rem] flex items-center justify-center ${style}`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {done && (
        <Feedback
          correct={true}
          correctAnswer=""
          xpGained={xpGained}
          onNext={onNext}
        />
      )}
    </div>
  );
}
