// @use(kind, deps)
// @kind(store)
// @deps(React, Tauri FS, VaultContext, GameState)
import React, { createContext, useContext, useState, useEffect } from 'react';
import { readTextFile, writeTextFile, exists } from '@tauri-apps/plugin-fs';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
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

  const getMobileDir = () => {
    if (vaultPath && vaultPath.startsWith('documents://')) {
      return vaultPath.replace('documents://', '');
    }
    return 'EstudioOPL'; // fallback
  };

  // Load from FS or LocalStorage
  useEffect(() => {
    const loadState = async () => {
      setIsGameStateLoading(true);
      try {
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
            // First time, preserve current state (may contain wizard data)
            setGameState(prev => {
              writeTextFile(statePath, JSON.stringify(prev, null, 2)).catch(console.error);
              return prev;
            });
          }
          } catch (error) {
            console.error('Failed to load gamestate from Tauri FS:', error);
          }
        } else if (Capacitor.isNativePlatform() && vaultPath) {
          try {
            const result = await Filesystem.readFile({
              path: `${getMobileDir()}/gamestate.json`,
              directory: Directory.Documents,
              encoding: Encoding.UTF8,
            });
            const parsed = JSON.parse(result.data as string);
            
            // Migration script for old schema
            if (!parsed.roadmaps && parsed.roadmap) {
              const isRust = parsed.roadmap[0]?.title?.toLowerCase().includes('rust');
              parsed.roadmaps = isRust ? { 'rust': parsed.roadmap } : { 'sql': parsed.roadmap };
              parsed.activeSubjectId = isRust ? 'rust' : 'sql';
              delete parsed.roadmap;
            }
            if (!parsed.activeSubjectId) {
              parsed.activeSubjectId = Object.keys(parsed.roadmaps || {})[0] || 'sql';
            }
            if (!parsed.roadmaps['sql']) {
              parsed.roadmaps['sql'] = initialDefaultGameState.roadmaps['sql'];
            }
            setGameState({ ...initialDefaultGameState, ...parsed, roadmaps: { ...initialDefaultGameState.roadmaps, ...parsed.roadmaps } });
          } catch (e) {
            // First time, file doesn't exist
            setGameState(prev => {
              const saveInitial = async () => {
                try {
                  try {
                    await Filesystem.readdir({ path: getMobileDir(), directory: Directory.Documents });
                  } catch {
                    await Filesystem.mkdir({ path: getMobileDir(), directory: Directory.Documents, recursive: true });
                  }
                  await Filesystem.writeFile({
                    path: `${getMobileDir()}/gamestate.json`,
                    data: JSON.stringify(prev, null, 2),
                    directory: Directory.Documents,
                    encoding: Encoding.UTF8,
                  });
                } catch (writeErr) {
                  console.error('Failed to write initial gamestate:', writeErr);
                }
              };
              saveInitial();
              return prev;
            });
          }
        } else {
          // Fallback Web Logic
          const saved = localStorage.getItem('opl_gamestate');
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              
              if (!parsed.roadmaps && parsed.roadmap) {
                const isRust = parsed.roadmap[0]?.title?.toLowerCase().includes('rust');
                parsed.roadmaps = isRust ? { 'rust': parsed.roadmap } : { 'sql': parsed.roadmap };
                parsed.activeSubjectId = isRust ? 'rust' : 'sql';
                delete parsed.roadmap;
              }
              if (!parsed.activeSubjectId) {
                parsed.activeSubjectId = Object.keys(parsed.roadmaps || {})[0] || 'sql';
              }
              if (!parsed.roadmaps['sql']) {
                parsed.roadmaps['sql'] = initialDefaultGameState.roadmaps['sql'];
              }
              setGameState({ ...initialDefaultGameState, ...parsed, roadmaps: { ...initialDefaultGameState.roadmaps, ...parsed.roadmaps } });
            } catch (e) {
              console.error('Failed to parse localstorage gamestate');
            }
          }
        }
      } finally {
        setIsGameStateLoading(false);
      }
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
          console.error('Failed to save gamestate to Tauri FS:', error);
        }
      } else if (Capacitor.isNativePlatform() && vaultPath) {
        try {
          await Filesystem.writeFile({
            path: `${getMobileDir()}/gamestate.json`,
            data: JSON.stringify(gameState, null, 2),
            directory: Directory.Documents,
            encoding: Encoding.UTF8,
          });
        } catch (error) {
          console.error('Failed to save gamestate to Capacitor FS:', error);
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
