// @use(kind, deps)
// @kind(store)
// @deps(React, Tauri FS, VaultContext, GameState)
import React, { createContext, useContext, useState, useEffect } from 'react';
import { readTextFile, writeTextFile, exists } from '@tauri-apps/plugin-fs';
import { useVault } from './VaultContext';
import { gameState as initialDefaultGameState } from '../data/gameState';
import type { GameState } from '../data/gameState';

interface GameStateContextType {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  isGameStateLoading: boolean;
}

const GameStateContext = createContext<GameStateContextType | undefined>(undefined);

export const GameStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { vaultPath } = useVault();
  const [gameState, setGameState] = useState<GameState>(initialDefaultGameState);
  const [isGameStateLoading, setIsGameStateLoading] = useState(true);

  // Load from FS or LocalStorage
  useEffect(() => {
    const loadState = async () => {
      setIsGameStateLoading(true);
      if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
        try {
          const statePath = `${vaultPath}/gamestate.json`;
          if (await exists(statePath)) {
            const content = await readTextFile(statePath);
            const parsed = JSON.parse(content);
            
            if (!parsed.roadmaps && parsed.roadmap) {
              const isRust = parsed.roadmap[0]?.title?.toLowerCase().includes('rust');
              parsed.roadmaps = isRust ? { 'rust': parsed.roadmap } : { 'sql': parsed.roadmap };
              parsed.activeSubjectId = isRust ? 'rust' : 'sql';
              delete parsed.roadmap;
            }
            if (!parsed.activeSubjectId) {
              parsed.activeSubjectId = Object.keys(parsed.roadmaps || {})[0] || 'sql';
            }

            // Fallback: Restore SQL if missing
            if (!parsed.roadmaps['sql']) {
              parsed.roadmaps['sql'] = initialDefaultGameState.roadmaps['sql'];
            }

            setGameState({ ...initialDefaultGameState, ...parsed, roadmaps: { ...initialDefaultGameState.roadmaps, ...parsed.roadmaps } });
          } else {
            // First time, write default state
            await writeTextFile(statePath, JSON.stringify(initialDefaultGameState, null, 2));
            setGameState(initialDefaultGameState);
          }
        } catch (error) {
          console.error('Failed to load gamestate from FS:', error);
        }
      } else {
        // Fallback Web Logic
        const saved = localStorage.getItem('opl_gamestate');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            
            // Migration script for old schema
            if (!parsed.roadmaps && parsed.roadmap) {
              parsed.roadmaps = {
                'sql': parsed.roadmap,
                'rust': parsed.roadmap // User reported they only see rust! That means they generated Rust and overwrote the roadmap. Let's map it to 'rust' if they had changed it, but actually, just mapping whatever they had to 'rust' and 'sql' is safer. Wait, if they generated rust, the levels will have Rust titles.
              };
              // Determine if it was rust or sql
              const isRust = parsed.roadmap[0]?.title?.toLowerCase().includes('rust');
              if (isRust) {
                parsed.roadmaps = { 'rust': parsed.roadmap };
                parsed.activeSubjectId = 'rust';
              } else {
                parsed.roadmaps = { 'sql': parsed.roadmap };
                parsed.activeSubjectId = 'sql';
              }
              delete parsed.roadmap;
            }
            if (!parsed.activeSubjectId) {
              parsed.activeSubjectId = Object.keys(parsed.roadmaps || {})[0] || 'sql';
            }

            // Fallback: If they migrated from a state where they overwrote SQL with Rust, restore SQL from default
            if (!parsed.roadmaps['sql']) {
              parsed.roadmaps['sql'] = initialDefaultGameState.roadmaps['sql'];
            }

            setGameState({ ...initialDefaultGameState, ...parsed, roadmaps: { ...initialDefaultGameState.roadmaps, ...parsed.roadmaps } });
          } catch (e) {
            console.error('Failed to parse localstorage gamestate');
          }
        }
      }
      setIsGameStateLoading(false);
    };

    loadState();
  }, [vaultPath]);

  // Save changes automatically
  useEffect(() => {
    if (isGameStateLoading) return; // Don't overwrite while loading

    const saveState = async () => {
      if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
        try {
          const statePath = `${vaultPath}/gamestate.json`;
          await writeTextFile(statePath, JSON.stringify(gameState, null, 2));
        } catch (error) {
          console.error('Failed to save gamestate to FS:', error);
        }
      } else {
        localStorage.setItem('opl_gamestate', JSON.stringify(gameState));
      }
    };

    saveState();
  }, [gameState, vaultPath, isGameStateLoading]);

  return (
    <GameStateContext.Provider value={{ gameState, setGameState, isGameStateLoading }}>
      {children}
    </GameStateContext.Provider>
  );
};

export const useGameState = () => {
  const context = useContext(GameStateContext);
  if (context === undefined) {
    throw new Error('useGameState must be used within a GameStateProvider');
  }
  return context;
};
