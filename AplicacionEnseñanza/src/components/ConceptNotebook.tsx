import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Concept } from '../data/gameState';
import { useGameState } from '../context/GameStateContext';

interface ConceptNotebookProps {
  concepts: Concept[];
  onClose: () => void;
}

export const ConceptNotebook: React.FC<ConceptNotebookProps> = ({ concepts, onClose }) => {
  const { setGameState } = useGameState();
  const [selectedConcept, setSelectedConcept] = useState<Concept | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [mobileView, setMobileView] = useState<'index' | 'content'>('index');

  const handleSaveNote = () => {
    if (!selectedConcept) return;
    
    // Update the concept in global state to append user's custom notes
    setGameState(prev => {
      const newConcepts = prev.concepts.map(c => {
        if (c.id === selectedConcept.id) {
          const updatedConcept = {
            ...c,
            description: customNote ? `${c.description}\n\n[Apunte del Jugador]: ${customNote}` : c.description
          };
          setSelectedConcept(updatedConcept); // Update local view
          return updatedConcept;
        }
        return c;
      });
      return { ...prev, concepts: newConcepts };
    });
    
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 perspective-1000">
      
      {/* Spellbook Container */}
      <motion.div 
        initial={{ rotateX: 90, opacity: 0 }}
        animate={{ rotateX: 0, opacity: 1 }}
        exit={{ rotateX: -90, opacity: 0 }}
        transition={{ type: "spring", damping: 20 }}
        className="w-full max-w-5xl h-[80vh] flex bg-[#2a1c11] rounded-r-3xl rounded-l-md shadow-[0_0_50px_rgba(234,179,8,0.2)] border-4 border-[#1a110a] relative"
        style={{ backgroundImage: 'radial-gradient(#3a2c21 1px, transparent 1px)', backgroundSize: '20px 20px' }}
      >
        {/* Book Binding / Lomo (Solo en Desktop) */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-8 -ml-4 bg-gradient-to-r from-[#1a110a] via-[#3a2c21] to-[#1a110a] border-x border-[#0a0502] z-10 shadow-2xl" />

        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute -top-6 -right-6 w-12 h-12 bg-[#1a110a] text-yellow-500 rounded-full border-2 border-yellow-700 font-bold text-xl hover:scale-110 hover:text-white transition-all z-50 shadow-lg"
        >
          X
        </button>

        {/* Left Page (Index) */}
        <div className={`flex-1 bg-[#f4e4bc] m-2 md:m-4 md:mr-6 rounded-sm shadow-inner p-4 md:p-8 overflow-y-auto ${mobileView === 'content' ? 'hidden md:block' : 'block'}`} style={{ boxShadow: 'inset -10px 0 20px rgba(0,0,0,0.1)' }}>
          <h2 className="text-3xl font-serif text-[#4a3219] border-b-2 border-[#8b5e34] pb-4 mb-6 text-center font-bold">
            Índice de Hechizos
          </h2>
          
          <div className="space-y-4">
            {concepts.map((concept, idx) => (
              <button
                key={concept.id}
                onClick={() => {
                  setSelectedConcept(concept);
                  setIsEditing(false);
                  setCustomNote('');
                  setMobileView('content');
                }}
                className={`w-full text-left p-4 rounded-lg transition-all font-serif border-2 ${
                  selectedConcept?.id === concept.id
                  ? 'bg-[#e4d4ac] border-[#8b5e34] shadow-md text-[#4a3219] scale-105'
                  : 'bg-transparent border-transparent text-[#6b4e24] hover:bg-[#ebdaba] hover:border-[#ebdaba]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-lg">{idx + 1}. {concept.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#8b5e34] text-xl">✒️</span>
                    <span className="text-[#8b5e34] md:hidden text-2xl font-bold">→</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Page (Content) */}
        <div className={`flex-1 bg-[#f4e4bc] m-2 md:m-4 md:ml-6 rounded-sm shadow-inner p-4 md:p-8 overflow-y-auto relative ${mobileView === 'index' ? 'hidden md:block' : 'block'}`} style={{ boxShadow: 'inset 10px 0 20px rgba(0,0,0,0.1)' }}>
          {mobileView === 'content' && (
            <button 
              onClick={() => setMobileView('index')}
              className="md:hidden absolute top-4 left-4 z-10 bg-[#e4d4ac] border-2 border-[#8b5e34] text-[#4a3219] w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md active:scale-95"
            >
              ←
            </button>
          )}
          <AnimatePresence mode="wait">
            {selectedConcept ? (
              <motion.div 
                key={selectedConcept.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col font-serif text-[#4a3219]"
              >
                <h3 className="text-4xl font-bold mb-6 text-center text-[#2a1c11] drop-shadow-sm">{selectedConcept.name}</h3>
                
                <div className="mb-6">
                  <p className="text-lg leading-relaxed whitespace-pre-wrap">{selectedConcept.description}</p>
                </div>

                <div className="mb-6 relative">
                  <h4 className="text-xl font-bold mb-2 border-b border-[#8b5e34]/30 pb-1">Fundamento Arcano (Explicación)</h4>
                  <p className="leading-relaxed bg-[#e4d4ac]/50 p-4 rounded italic border-l-4 border-[#8b5e34]">
                    {selectedConcept.explanation}
                  </p>
                </div>

                <div className="mb-8">
                  <h4 className="text-xl font-bold mb-2 border-b border-[#8b5e34]/30 pb-1">Fórmula (Ejemplo)</h4>
                  <pre className="bg-[#2a1c11] text-[#e4d4ac] p-4 rounded-lg overflow-x-auto font-mono text-sm shadow-inner">
                    <code>{selectedConcept.example}</code>
                  </pre>
                </div>

                {/* Player Notes Section */}
                <div className="mt-auto border-t-2 border-dashed border-[#8b5e34] pt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-bold">Apuntes del Hechicero</h4>
                    {!isEditing && (
                      <button 
                        onClick={() => setIsEditing(true)}
                        className="px-4 py-1 bg-[#8b5e34] text-[#f4e4bc] rounded-full text-sm font-bold hover:bg-[#6b4e24] transition-colors shadow-sm"
                      >
                        ✎ Añadir Nota
                      </button>
                    )}
                  </div>
                  
                  {isEditing ? (
                    <div className="flex flex-col gap-3">
                      <textarea 
                        className="w-full h-32 bg-[#e4d4ac] border border-[#8b5e34] rounded p-3 font-serif resize-none focus:outline-none focus:ring-2 ring-[#8b5e34]"
                        placeholder="Escribe tus propios apuntes aquí para complementar el conocimiento..."
                        value={customNote}
                        onChange={e => setCustomNote(e.target.value)}
                        autoFocus
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-[#8b5e34] font-bold hover:bg-[#e4d4ac] rounded transition-colors">Cancelar</button>
                        <button onClick={handleSaveNote} className="px-4 py-2 bg-[#2a1c11] text-[#f4e4bc] font-bold rounded shadow-md hover:bg-black transition-colors">Guardar en el Grimorio</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm italic text-[#8b5e34] text-center">
                      (No hay apuntes adicionales registrados. Pulsa "Añadir Nota" para escribir tus reflexiones.)
                    </p>
                  )}
                </div>

              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-40 text-[#4a3219] font-serif">
                <span className="text-8xl mb-6">🖋️</span>
                <p className="text-xl text-center max-w-sm">
                  Las páginas están en blanco. Selecciona un hechizo del índice para revelar su contenido.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </motion.div>
    </div>
  );
};
