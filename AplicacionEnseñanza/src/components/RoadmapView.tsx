// @use(kind, props)
// @kind(component)
// @props({ gameState: GameState })
import React from 'react';
import type { GameState, Exercise } from '../data/gameState';
import { SkillTreeCanvas } from './SkillTreeCanvas';

interface RoadmapViewProps {
  gameState: GameState;
  onSelectNode: (exercise: Exercise) => void;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({ gameState, onSelectNode }) => {
  const currentRoadmap = gameState.roadmaps?.[gameState.activeSubjectId] || [];

  // Mock skeleton roadmap if real one is empty
  const isSkeleton = currentRoadmap.length === 0;
  const displayRoadmap = isSkeleton ? [
    {
      id: 'skel-lvl-1', title: 'Nivel 1: Inicio', description: '...', status: 'locked' as const,
      exercises: [
        { id: 'skel-ex-1', title: 'Fundamentos', description: '...', schema: '', expectedOutput: '', xpValue: 100, completed: false, status: 'locked' as const, dependencies: [] }
      ]
    },
    {
      id: 'skel-lvl-2', title: 'Nivel 2: Desarrollo', description: '...', status: 'locked' as const,
      exercises: [
        { id: 'skel-ex-2', title: 'Práctica A', description: '...', schema: '', expectedOutput: '', xpValue: 100, completed: false, status: 'locked' as const, dependencies: ['skel-ex-1'] },
        { id: 'skel-ex-3', title: 'Práctica B', description: '...', schema: '', expectedOutput: '', xpValue: 100, completed: false, status: 'locked' as const, dependencies: ['skel-ex-1'] }
      ]
    },
    {
      id: 'skel-lvl-3', title: 'Nivel 3: Maestría', description: '...', status: 'locked' as const,
      exercises: [
        { id: 'skel-ex-4', title: 'Proyecto Final', description: '...', schema: '', expectedOutput: '', xpValue: 200, completed: false, status: 'locked' as const, dependencies: ['skel-ex-2', 'skel-ex-3'] }
      ]
    }
  ] : currentRoadmap;

  return (
    <div className="flex flex-col gap-8 p-6 md:p-8 max-w-3xl mx-auto h-full min-h-[600px]">
      <div>
        <h2 className="text-gradient text-3xl mb-2">Roadmap de la Materia</h2>
        <p className="text-text-main">Aquí verás tu progreso específico para la materia seleccionada.</p>
      </div>

      {/* Roadmap Tree */}
      <div className="flex-1 w-full relative">
        <h3 className="mb-4 text-text-light text-xl flex items-center gap-2">
          Árbol de Habilidades 
          {isSkeleton && <span className="bg-primary-dim/20 text-primary-dim text-xs px-2 py-1 rounded-full">Ejemplo Estructural</span>}
        </h3>
        
        {isSkeleton && (
          <div className="bg-brand-bg/80 backdrop-blur-sm border border-brand-border p-6 rounded-xl mb-4 text-center">
            <h4 className="text-primary-glow font-bold text-lg mb-2">Tu Archipiélago está vacío</h4>
            <p className="text-text-main text-sm">
              Dirígete a la pestaña de <strong>Materias (Brújula)</strong>, selecciona una materia bloqueada e inicialízala con el Game Master para generar tu propio mapa de conocimiento.
            </p>
          </div>
        )}

        <div className={`flex-1 w-full relative h-full ${isSkeleton ? "opacity-40 pointer-events-none grayscale blur-[1px] transition-all" : ""}`}>
          <SkillTreeCanvas roadmap={displayRoadmap} onSelectNode={onSelectNode} />
        </div>
      </div>
    </div>
  );
};
