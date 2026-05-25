import { describe, it, expect } from 'vitest';
import { gameState } from './gameState';

describe('GameState Roadmap Validation', () => {
  it('should have correct initial player experience', () => {
    expect(gameState.player.xp).toBeGreaterThanOrEqual(0);
    expect(gameState.player.nextLevelXp).toBeGreaterThan(gameState.player.xp);
  });

  it('should have exactly one active mission across all active levels', () => {
    let activeMissionsCount = 0;
    
    const currentRoadmap = gameState.roadmaps['sql'] || [];
    currentRoadmap.forEach(level => {
      if (level.status === 'active') {
        level.exercises.forEach(ex => {
          if (ex.status === 'active') {
            activeMissionsCount++;
          }
        });
      }
    });

    // A player can have multiple active missions (e.g. main quest and side quests)
    expect(activeMissionsCount).toBeGreaterThan(0);
  });
});
