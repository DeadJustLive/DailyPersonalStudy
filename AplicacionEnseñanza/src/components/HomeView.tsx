import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { useVault } from '../context/VaultContext';
import { type ViewId } from './FloatingNavbar';
import { aiService, type PrestigeRecommendation } from '../services/aiService';

interface HomeViewProps {
  onNavigate?: (view: ViewId) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const { gameState, setGameState } = useGameState();
  const { documents } = useVault();
  
  const { player, roadmaps, activeSubjectId, oracleContext } = gameState;
  
  const currentRoadmap = roadmaps[activeSubjectId] || [];
  const activeSubject = currentRoadmap.find(r => r.status === 'active')?.title || 'Ningún curso activo';
  
  const progressPercentage = Math.min(100, Math.round((player.xp / player.nextLevelXp) * 100));

  const [isDetecting, setIsDetecting] = useState(false);
  const [prestigeResult, setPrestigeResult] = useState<PrestigeRecommendation | 'none' | null>(null);

  const handleDetectSynergies = async () => {
    setIsDetecting(true);
    
    // Extraer materias completadas (simularemos que las activas también cuentan por ahora)
    const completedSubjects = Object.keys(gameState.roadmaps);
    if (completedSubjects.length === 0 && (gameState.customSubjects || []).length > 0) {
      completedSubjects.push(...(gameState.customSubjects || []).map(s => s.name));
    }
    if (completedSubjects.length === 0) {
      completedSubjects.push('SQL', 'React'); // Mock fallback for testing
    }

    const vaultTags = documents.map(d => d.tags).flat().filter(Boolean) as string[];
    
    const result = await aiService.evaluatePrestigeEligibility(completedSubjects, vaultTags);
    
    if (result.isEligible && result.name) {
      // Registrar la materia si no existe ya
      const newId = result.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const alreadyExists = (gameState.customSubjects || []).some(s => s.id === newId);
      
      if (!alreadyExists) {
        setGameState(prev => ({
          ...prev,
          customSubjects: [
            ...(prev.customSubjects || []),
            {
              id: newId,
              name: result.name!,
              icon: result.icon || '🌟',
              context: result.context || 'Clase de prestigio desbloqueada.',
              isPrestige: true
            }
          ]
        }));
      }
      setPrestigeResult(result);
    } else {
      setPrestigeResult('none');
    }
    
    setIsDetecting(false);
  };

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

      {/* Acciones Rápidas (Entrenamiento y Oráculo) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
        <button 
          onClick={() => onNavigate && onNavigate('review')}
          className="glass-panel p-6 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-indigo-500/50 hover:border-indigo-400 hover:bg-white/5 transition-all text-center cursor-pointer group"
        >
          <span className="text-4xl group-hover:scale-110 transition-transform">⚔️</span>
          <div>
            <h3 className="font-bold text-lg text-indigo-300 uppercase tracking-wider">Sala de Entrenamiento</h3>
            <p className="text-text-main text-sm mt-1">Repasa tus pergaminos y gana XP</p>
          </div>
        </button>

        <button 
          onClick={() => onNavigate && onNavigate('oracle')}
          className="glass-panel p-6 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-cyan-500/50 hover:border-cyan-400 hover:bg-white/5 transition-all text-center cursor-pointer group"
        >
          <span className="text-4xl group-hover:scale-110 transition-transform">🔮</span>
          <div>
            <h3 className="font-bold text-lg text-cyan-300 uppercase tracking-wider">Santuario del Oráculo</h3>
            <p className="text-text-main text-sm mt-1">Consultas mágicas de conocimiento global</p>
          </div>
        </button>

        <button 
          onClick={handleDetectSynergies}
          disabled={isDetecting}
          className="glass-panel p-6 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-amber-500/50 hover:border-amber-400 hover:bg-white/5 transition-all text-center cursor-pointer group disabled:opacity-50 md:col-span-2"
        >
          <span className={`text-4xl ${isDetecting ? 'animate-spin' : 'group-hover:scale-110 transition-transform'}`}>
            {isDetecting ? '⏳' : '👁️'}
          </span>
          <div>
            <h3 className="font-bold text-lg text-amber-300 uppercase tracking-wider">Buscar Sinergias</h3>
            <p className="text-text-main text-sm mt-1">El Oráculo meditará sobre tu progreso para forjar Clases de Prestigio</p>
          </div>
        </button>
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

      {/* Modal Result */}
      {prestigeResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className={`bg-brand-bg border ${prestigeResult !== 'none' ? 'border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.2)]' : 'border-brand-border'} rounded-xl w-full max-w-md overflow-hidden flex flex-col relative`}>
            {prestigeResult !== 'none' && (
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600"></div>
            )}
            
            <div className="p-6 text-center">
              <span className="text-6xl block mb-4">
                {prestigeResult !== 'none' ? prestigeResult.icon || '🌌' : '👁️'}
              </span>
              <h3 className={`text-2xl font-bold mb-2 ${prestigeResult !== 'none' ? 'text-cyan-300' : 'text-text-light'}`}>
                {prestigeResult !== 'none' ? '¡Clase de Prestigio Desbloqueada!' : 'Aún no estás listo'}
              </h3>
              
              {prestigeResult !== 'none' ? (
                <>
                  <p className="text-white text-lg font-bold mb-2">{prestigeResult.name}</p>
                  <p className="text-text-main text-sm italic border-l-2 border-cyan-800 bg-white/5 p-3 rounded">
                    "{prestigeResult.context}"
                  </p>
                  <p className="text-primary-glow text-xs mt-4 uppercase tracking-widest font-bold">Revisa el estante de Prestigio en Materias</p>
                </>
              ) : (
                <p className="text-text-main text-sm">
                  El Oráculo no ha detectado suficientes conexiones lógicas en tu Grimorio para forjar una especialización. Sigue estudiando los fundamentos.
                </p>
              )}
            </div>

            <div className="p-4 border-t border-brand-border bg-white/5 flex justify-center">
              <button 
                onClick={() => setPrestigeResult(null)}
                className="px-8 py-2 bg-white/10 hover:bg-white/20 text-white rounded font-bold transition-colors"
              >
                Comprendido
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
