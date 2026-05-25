// @use(kind, compose)
// @kind(page)
// @compose(FloatingNavbar, ActiveMission, RoadmapView, SubjectsView, SettingsView)
import { useState, useCallback, useMemo } from 'react';
import { FloatingNavbar, type ViewId } from './components/FloatingNavbar';
import { ActiveMission } from './components/ActiveMission';
import { ProfileView } from './components/ProfileView';
import { RoadmapView } from './components/RoadmapView';
import { SubjectsView } from './components/SubjectsView';
import { SettingsView } from './components/SettingsView';
import { SetupWizard } from './components/SetupWizard';
import { OracleView } from './components/OracleView';
import { HomeView } from './components/HomeView';
import { ReviewView } from './components/ReviewView';
import type { Level, Exercise } from './data/gameState';
import { useAILogger } from './hooks/useAILogger';
import { useGameState } from './context/GameStateContext';
import { useVault } from './context/VaultContext';
import { FloatingTools } from './components/FloatingTools';

function App() {
  const { vaultPath, setVaultPath } = useVault();
  const { gameState, setGameState, isGameStateLoading } = useGameState();
  const { logEvent } = useAILogger();
  const [activeView, setActiveView] = useState<ViewId>('home');
  const [isNavOpen, setIsNavOpen] = useState(false);
  const activeMission = useMemo(() => {
    const currentRoadmap = gameState.roadmaps[gameState.activeSubjectId] || [];
    for (const level of currentRoadmap) {
      if (level.status === 'active') {
        const mission = level.exercises.find(ex => ex.status === 'active');
        if (mission) return mission;
      }
    }
    return undefined;
  }, [gameState]);

  const handleNavigate = useCallback((view: ViewId) => {
    setActiveView(view);
    logEvent('NAVIGATE', `View changed to: ${view}`);
  }, [logEvent]);

  const handleSelectSubject = (subjectId: string, newRoadmap?: Level[]) => {
    setGameState(prev => ({
      ...prev,
      activeSubjectId: subjectId,
      roadmaps: newRoadmap ? {
        ...prev.roadmaps,
        [subjectId]: newRoadmap
      } : prev.roadmaps
    }));
    handleNavigate('roadmap');
  };

  const handleSelectNode = (exercise: Exercise) => {
    // Activar misión seleccionada (demo)
    setGameState(prev => {
      const subjectId = prev.activeSubjectId;
      const currentRoadmap = prev.roadmaps[subjectId] || [];
      const newRoadmap = currentRoadmap.map(l => ({
        ...l,
        exercises: l.exercises.map(ex => ex.id === exercise.id ? { ...ex, status: 'active' as const } : 
          (ex.status === 'active' ? { ...ex, status: 'locked' as const } : ex))
      }));
      return { 
        ...prev, 
        roadmaps: {
          ...prev.roadmaps,
          [subjectId]: newRoadmap
        } 
      };
    });
    handleNavigate('mission');
  };

  const renderView = () => {
    switch (activeView) {
      case 'home': return <HomeView />;
      case 'profile': return <ProfileView gameState={gameState} />;
      case 'roadmap': return <RoadmapView gameState={gameState} onSelectNode={handleSelectNode} />;
      case 'mission': return <ActiveMission mission={activeMission} />;
      case 'review': return <ReviewView />;
      case 'subjects': return <SubjectsView onSelectSubject={handleSelectSubject} />;
      case 'settings': return <SettingsView />;
      case 'oracle': return <OracleView gameState={gameState} onClose={() => handleNavigate('home')} />;
    }
  };

  if (!vaultPath) {
    return (
      <SetupWizard onComplete={(path) => {
        setVaultPath(path);
      }} />
    );
  }

  if (isGameStateLoading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-t-primary-glow border-r-primary-glow border-b-transparent border-l-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full h-screen overflow-hidden relative">
      {/* Main Content */}
      <div className="w-full h-full overflow-y-auto pb-24 md:pb-6 pt-6">
        {renderView()}
      </div>

      {activeView !== 'oracle' && (
        <>
          {/* Floating Navbar */}
          <FloatingNavbar activeView={activeView} onNavigate={handleNavigate} onMenuToggle={setIsNavOpen} />

          {/* Global Floating Tools (Grimorio & Apuntes) */}
          <FloatingTools isHidden={isNavOpen} />
        </>
      )}
    </div>
  );
}

export default App;
