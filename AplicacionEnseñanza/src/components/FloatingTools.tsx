import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGameState } from '../context/GameStateContext';
import { useSettings } from '../context/SettingsContext';
import { ConceptNotebook } from './ConceptNotebook';
import { NotesModal } from './NotesModal';

interface FloatingToolsProps {
  isHidden?: boolean;
}

export const FloatingTools: React.FC<FloatingToolsProps> = ({ isHidden = false }) => {
  const { gameState } = useGameState();
  const { isLeftyMode } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [showNotebook, setShowNotebook] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);

  // If we had multiple subjects, we'd check context here. 
  // For now we just use global concepts.
  const hasConcepts = gameState.concepts.length > 0;

  const handleOpenNotebook = () => {
    if (!hasConcepts) {
      alert('Selecciona una materia primero o completa una misión para generar el Grimorio.');
      return;
    }
    setShowNotebook(true);
    setIsOpen(false);
  };

  const handleOpenNotes = () => {
    setShowNotesModal(true);
    setIsOpen(false);
  };

  const horizontalPosClass = isLeftyMode ? 'left-6' : 'right-6';

  return (
    <>
      {/* 
        FloatingNavbar is at bottom-6. 
        We place this at bottom-24 (index 1 vertically) so it sits right above it.
      */}
      <div 
        className={`fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] ${horizontalPosClass} z-40 flex flex-col ${isLeftyMode ? 'items-start' : 'items-end'} gap-3 transition-all duration-300 pointer-events-none ${
          isHidden ? 'opacity-0 scale-75 translate-y-10' : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        {/* Menú Desplegable (Vertical) - Animación igual que FloatingNavbar */}
        <div 
          className={`flex flex-col gap-2 transition-all duration-300 origin-bottom ${
            isOpen ? 'scale-100 opacity-100' : 'scale-y-0 opacity-0 pointer-events-none'
          }`}
        >
          <button 
            onClick={handleOpenNotebook}
            className={`flex items-center gap-3 px-4 py-3 bg-[#2a1c11] border border-[#8b5e34] text-[#f4e4bc] font-serif rounded-xl shadow-lg hover:bg-[#3a2c21] transition-colors whitespace-nowrap pointer-events-auto ${isLeftyMode ? 'origin-left' : 'origin-right'}`}
          >
            <span className="text-xl">📖</span>
            <span>Grimorio (Conceptos)</span>
          </button>
              
          <button 
            onClick={handleOpenNotes}
            className={`flex items-center gap-3 px-4 py-3 bg-brand-surface border border-brand-border text-text-main rounded-xl shadow-lg hover:border-primary-dim transition-colors whitespace-nowrap pointer-events-auto ${isLeftyMode ? 'origin-left' : 'origin-right'}`}
          >
            <span className="text-xl">📝</span>
            <span>Mis Apuntes Libres</span>
          </button>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(74,222,128,0.3)] transition-all pointer-events-auto ${
            isOpen 
            ? 'bg-primary-glow text-black rotate-45' 
            : 'bg-[#0b1120] text-primary-glow border border-primary-glow hover:scale-110'
          } ${isLeftyMode ? 'ml-1' : 'mr-1'}`}
        >
          {isOpen ? '+' : '✨'}
        </button>
      </div>

      <AnimatePresence>
        {showNotebook && (
          <ConceptNotebook 
            concepts={gameState.concepts} 
            onClose={() => setShowNotebook(false)} 
          />
        )}
        {showNotesModal && (
          <NotesModal
            onClose={() => setShowNotesModal(false)}
            defaultSubject={(gameState.roadmaps[gameState.activeSubjectId] || []).find(r => r.status === 'active')?.title || gameState.activeSubjectId}
          />
        )}
      </AnimatePresence>
    </>
  );
};
