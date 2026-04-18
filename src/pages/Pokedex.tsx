import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/useGameStore';
import { TypeBadge } from '../components/TypeBadge';

export function Pokedex() {
  const navigate = useNavigate();
  const { pool, discovered } = useGameStore();

  const sortedPool = [...pool].sort((a, b) => a.id - b.id);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-gray-700 transition-colors text-xl"
          >
            ←
          </button>
          <h1 className="text-xl font-black text-gray-900">Pokédex</h1>
          <span className="ml-auto text-gray-500 text-sm">
            {discovered.length}/{pool.length} découverts
          </span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto w-full px-4 py-6">
        {pool.length === 0 ? (
          <p className="text-center text-gray-400 mt-20">Chargement...</p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {sortedPool.map((pokemon) => {
              const isDiscovered = discovered.includes(pokemon.id);

              return (
                <div
                  key={pokemon.id}
                  className={`
                    bg-white border rounded-xl p-3 flex flex-col items-center gap-1 text-center
                    transition-all duration-200
                    ${isDiscovered
                      ? 'border-gray-200 hover:border-yellow-400 hover:shadow-md shadow-sm'
                      : 'border-gray-100 opacity-50'}
                  `}
                >
                  <span className="text-gray-400 text-xs">#{pokemon.id}</span>
                  <img
                    src={isDiscovered ? pokemon.spriteHD : pokemon.sprite}
                    alt={isDiscovered ? pokemon.nameFr : '???'}
                    className={`w-16 h-16 object-contain ${!isDiscovered ? 'silhouette' : ''}`}
                  />
                  <p className={`text-xs font-bold capitalize ${isDiscovered ? 'text-gray-800' : 'text-gray-400'}`}>
                    {isDiscovered ? pokemon.nameFr : '???'}
                  </p>
                  {isDiscovered && (
                    <div className="flex gap-1 flex-wrap justify-center">
                      {pokemon.types.map((t) => (
                        <TypeBadge key={t} type={t} size="sm" />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
