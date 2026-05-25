import React from 'react';
import { useGameState } from '../context/GameStateContext';
import { useVault } from '../context/VaultContext';

export const HomeView: React.FC = () => {
  const { gameState } = useGameState();
  const { documents } = useVault();
  
  const { player, roadmaps, activeSubjectId, oracleContext } = gameState;
  
  const currentRoadmap = roadmaps[activeSubjectId] || [];
  const activeSubject = currentRoadmap.find(r => r.status === 'active')?.title || 'Ningún curso activo';
  
  const progressPercentage = Math.min(100, Math.round((player.xp / player.nextLevelXp) * 100));

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8 max-w-4xl mx-auto font-sans">
      
      {/* Header Profile */}
      <div className="glass-panel p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"></div>
        
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-900 to-indigo-900 border-2 border-cyan-400 flex items-center justify-center text-4xl shadow-[0_0_15px_rgba(34,211,238,0.4)]">
          🧙‍♂️
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-3xl font-bold text-text-light mb-1">
            Saludos, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">{player.username}</span>
          </h2>
          <p className="text-primary-glow font-medium uppercase tracking-widest text-sm mb-4">
            {player.title}
          </p>
          
          <div className="flex flex-col gap-2 w-full max-w-md mx-auto md:mx-0">
            <div className="flex justify-between text-sm">
              <span className="text-text-main">Nivel {player.level}</span>
              <span className="text-cyan-300 font-bold">{player.xp} / {player.nextLevelXp} XP</span>
            </div>
            <div className="h-3 w-full bg-brand-bg rounded-full overflow-hidden border border-brand-border">
              <div 
                className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 rounded-full transition-all duration-1000"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Active Course */}
        <div className="glass-panel p-6 flex flex-col gap-4 border-l-4 border-l-purple-500">
          <div className="flex items-center gap-3 text-purple-400">
            <span className="text-2xl">🗺️</span>
            <h3 className="font-bold text-lg uppercase tracking-wider">Misión Actual</h3>
          </div>
          <p className="text-text-light text-xl font-serif">
            {activeSubject}
          </p>
          <p className="text-text-main text-sm">
            Continúa tu aprendizaje abriendo el Mapa y superando los desafíos de este sendero.
          </p>
        </div>

        {/* Vault Stats */}
        <div className="glass-panel p-6 flex flex-col gap-4 border-l-4 border-l-green-500">
          <div className="flex items-center gap-3 text-green-400">
            <span className="text-2xl">📚</span>
            <h3 className="font-bold text-lg uppercase tracking-wider">Tu Grimorio</h3>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-text-light">{documents.length}</span>
            <span className="text-text-main">pergaminos creados</span>
          </div>
          <p className="text-text-main text-sm">
            Has forjado nuevos conocimientos en la bóveda que fortalecen tu magia.
          </p>
        </div>
      </div>

      {/* Oracle Context */}
      <div className="glass-panel p-6 border border-cyan-900/50 shadow-[0_0_20px_rgba(8,145,178,0.1)] relative">
        <div className="absolute top-4 right-4 text-3xl opacity-20">🔮</div>
        <h3 className="text-cyan-400 font-bold text-lg mb-3 flex items-center gap-2">
          <span>Ojo del Oráculo</span>
        </h3>
        <p className="text-text-light italic font-serif leading-relaxed border-l-2 border-cyan-800 pl-4">
          "{oracleContext || 'El Oráculo aún no te conoce. Búscalo en la barra de navegación para iniciar tu primer enlace mental.'}"
        </p>
        <p className="text-xs text-primary-dim mt-4 uppercase tracking-widest">
          Perfil Psicomágico Condensado
        </p>
      </div>

    </div>
  );
};
