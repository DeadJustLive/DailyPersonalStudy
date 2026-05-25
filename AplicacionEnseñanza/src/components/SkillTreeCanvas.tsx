import React, { useMemo } from 'react';
import type { Exercise, Level } from '../data/gameState';
import { SkillNode } from './SkillNode';

interface SkillTreeCanvasProps {
  roadmap: Level[];
  onSelectNode: (exercise: Exercise) => void;
}

export const SkillTreeCanvas: React.FC<SkillTreeCanvasProps> = ({ roadmap, onSelectNode }) => {
  // A simple layout: 
  // We'll place each level in a vertical section.
  // Within a level, we space out the exercises horizontally.
  
  const layout = useMemo(() => {
    const nodes: { ex: Exercise; x: number; y: number; levelIndex: number }[] = [];
    const edges: { x1: number; y1: number; x2: number; y2: number; active: boolean }[] = [];
    
    const LEVEL_HEIGHT = 160;
    const CANVAS_WIDTH = 1000; // Using a fixed width to allow horizontal scrolling
    
    // Map of ID to its coordinates
    const coordsMap = new Map<string, {x: number, y: number, completed: boolean}>();

    roadmap.forEach((level, lIndex) => {
      const y = (lIndex + 1) * LEVEL_HEIGHT;
      const count = level.exercises.length;
      
      level.exercises.forEach((ex, eIndex) => {
        // distribute horizontally
        const x = (CANVAS_WIDTH / (count + 1)) * (eIndex + 1);
        
        nodes.push({ ex, x, y, levelIndex: lIndex });
        coordsMap.set(ex.id, { x, y, completed: ex.status === 'completed' || ex.status === 'active' });
      });
    });

    // Compute edges based on dependencies
    roadmap.forEach((level, lIndex) => {
      level.exercises.forEach(ex => {
        if (ex.dependencies && ex.dependencies.length > 0) {
          const current = coordsMap.get(ex.id);
          if (current) {
            ex.dependencies.forEach(depId => {
              const parent = coordsMap.get(depId);
              if (parent) {
                edges.push({
                  x1: parent.x,
                  y1: parent.y,
                  x2: current.x,
                  y2: current.y,
                  active: parent.completed
                });
              }
            });
          }
        } else if (lIndex > 0) {
          // Fallback: If no explicit dependencies, connect to the first node of the previous level
          // just so it doesn't look completely disconnected.
          const current = coordsMap.get(ex.id);
          if (current) {
            const prevLevel = roadmap[lIndex - 1];
            if (prevLevel && prevLevel.exercises.length > 0) {
              const parent = coordsMap.get(prevLevel.exercises[0].id);
              if (parent) {
                edges.push({
                  x1: parent.x,
                  y1: parent.y,
                  x2: current.x,
                  y2: current.y,
                  active: parent.completed
                });
              }
            }
          }
        }
      });
    });

    return { nodes, edges };
  }, [roadmap]);

  const canvasHeight = (roadmap.length + 2) * 160;

  return (
    <div className="w-full h-full overflow-auto relative rounded-xl border border-brand-border/30 shadow-inner bg-[#0b1120]">
      <svg className="absolute top-0 left-0 pointer-events-none" style={{ minWidth: 1000, height: canvasHeight }}>
        <defs>
          <linearGradient id="activeLine" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#4ade80" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {layout.edges.map((edge, i) => (
          <path
            key={i}
            d={`M ${edge.x1} ${edge.y1} C ${edge.x1} ${(edge.y1 + edge.y2)/2}, ${edge.x2} ${(edge.y1 + edge.y2)/2}, ${edge.x2} ${edge.y2}`}
            fill="none"
            stroke={edge.active ? 'url(#activeLine)' : '#1e293b'}
            strokeWidth={edge.active ? 4 : 2}
            className="transition-colors duration-500"
            strokeDasharray={edge.active ? "none" : "5,5"}
          />
        ))}
      </svg>
      
      <div className="absolute top-0 left-0" style={{ width: 1000, height: canvasHeight }}>
        {layout.nodes.map(node => (
          <SkillNode
            key={node.ex.id}
            id={node.ex.id}
            title={node.ex.title}
            status={node.ex.status}
            x={node.x}
            y={node.y}
            onClick={() => onSelectNode(node.ex)}
          />
        ))}
      </div>
    </div>
  );
};
