import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { aiService } from '../services/aiService';
import type { GameState } from '../data/gameState';

import { useGameState } from '../context/GameStateContext';

interface OracleViewProps {
  gameState: GameState;
  onClose?: () => void;
}

type Message = { role: 'user' | 'assistant'; content: string };

export const OracleView: React.FC<OracleViewProps> = ({ gameState, onClose }) => {
  const { setGameState } = useGameState();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Saludos, buscador de conocimiento. Soy el Oráculo. ¿Qué misterios de la magia o el código deseas desentrañar hoy?' }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Selector de Materia
  const { roadmaps, activeSubjectId: activeSubId } = gameState;
  const currentRoadmap = roadmaps[activeSubId] || [];
  const initialSubjectTitle = currentRoadmap.length > 0 ? (currentRoadmap[0].title || activeSubId) : 'Conocimiento General';
  
  // Derivar las materias disponibles en base a los roadmaps generados y materias base
  const generatedSubjects = Object.keys(roadmaps).map(key => roadmaps[key]?.[0]?.title || key);
  const customSubjects = (gameState.customSubjects || []).map(cs => cs.name);
  const subjects = Array.from(new Set(['Conocimiento General', ...generatedSubjects, ...customSubjects]));
  
  const [activeSubject, setActiveSubject] = useState(initialSubjectTitle);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);

  const getSubjectIcon = (sub: string) => {
    const s = sub.toLowerCase();
    if (s.includes('rust')) return '🦀';
    if (s.includes('sql') || s.includes('datos')) return '🗃️';
    if (s.includes('react') || s.includes('frontend')) return '⚛️';
    if (s.includes('general')) return '🔮';
    return '📓'; // Default notebook icon
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;

    const userMessage: Message = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsThinking(true);

    const response = await aiService.askOracle(newMessages, activeSubject, gameState.oracleContext || "", subjects);
    
    setMessages([...newMessages, { role: 'assistant', content: response }]);
    setIsThinking(false);
  };

  const handleCondenseAndClear = async () => {
    if (messages.length <= 1) return; // Only initial greeting
    setIsThinking(true);
    const newContext = await aiService.condenseOracleContext(messages, gameState.oracleContext || "");
    setGameState(prev => ({ ...prev, oracleContext: newContext }));
    setMessages([{ role: 'assistant', content: 'He condensado nuestra conversación en mi memoria eterna. ¿Deseas explorar otro sendero mágico?' }]);
    setIsThinking(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-start p-4 max-w-4xl mx-auto relative font-serif">
      
      {/* Botón de Salir (X) */}
      {onClose && (
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-50 w-10 h-10 bg-brand-bg/80 border border-cyan-800 rounded-full flex items-center justify-center text-cyan-500 hover:text-cyan-300 hover:bg-cyan-900/50 hover:scale-110 transition-all shadow-[0_0_15px_rgba(8,145,178,0.3)] backdrop-blur"
          title="Volver al Inicio"
        >
          ✕
        </button>
      )}

    {/* Crystal Ball Header */}
      <div className="flex flex-col items-center mb-4 z-10 mt-2">
        <div className="relative w-20 h-20 flex items-center justify-center">
          {/* Base of the Crystal Ball */}
          <div className="absolute -bottom-2 w-16 h-6 bg-gradient-to-r from-[#2a1c11] via-[#4a3219] to-[#2a1c11] rounded-[50%] border-b-2 border-[#1a110a] shadow-xl z-0" />
          
          {/* The Crystal Ball itself */}
          <motion.div 
            animate={{ 
              boxShadow: isThinking 
                ? ['0 0 15px #06b6d4', '0 0 40px #06b6d4', '0 0 15px #06b6d4'] 
                : ['0 0 5px #0891b2', '0 0 15px #0891b2', '0 0 5px #0891b2'],
            }}
            transition={{ duration: isThinking ? 1 : 4, repeat: Infinity, ease: "easeInOut" }}
            className={`relative z-10 w-16 h-16 rounded-full border border-cyan-300/30 overflow-hidden ${
              isThinking ? 'bg-gradient-to-br from-cyan-400 via-blue-600 to-indigo-900' : 'bg-gradient-to-br from-cyan-900 via-blue-900 to-indigo-950'
            }`}
          >
            {/* Inner glow and reflections */}
            <div className="absolute top-2 left-4 w-10 h-6 bg-white/20 rounded-[50%] rotate-[-30deg] blur-[2px]" />
            <motion.div 
              animate={{ opacity: [0.3, 0.7, 0.3], scale: [0.9, 1.1, 0.9] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute inset-0 bg-cyan-400/20 mix-blend-screen rounded-full blur-md"
            />
          </motion.div>
        </div>
        
        <h2 className="mt-4 text-xl font-bold text-cyan-400 tracking-widest uppercase drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]">
          El Santuario del Oráculo
        </h2>
        
        {/* Subject Selector Modal Trigger */}
        <div className="flex justify-center mt-2">
          <button
            onClick={() => setIsSubjectModalOpen(true)}
            className="px-4 py-2 flex items-center gap-2 rounded-full text-sm font-bold transition-all border bg-cyan-900/80 text-cyan-200 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)] hover:bg-cyan-800"
          >
            <span className="text-lg">{getSubjectIcon(activeSubject)}</span>
            {activeSubject}
            <span className="text-cyan-400 ml-2">▼</span>
          </button>
        </div>
      </div>

      {/* Subject Selection Modal */}
      {isSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setIsSubjectModalOpen(false)}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0a0f18] border border-cyan-800 rounded-xl w-full max-w-sm shadow-[0_0_30px_rgba(8,145,178,0.3)] overflow-hidden flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-4 border-b border-cyan-900 bg-cyan-950/30 flex justify-between items-center">
              <h3 className="text-lg font-bold text-cyan-400">Seleccionar Tomo de Conocimiento</h3>
              <button onClick={() => setIsSubjectModalOpen(false)} className="text-cyan-600 hover:text-cyan-300">✕</button>
            </div>
            <div className="p-2 max-h-60 overflow-y-auto">
              {subjects.map(sub => (
                <button
                  key={sub}
                  onClick={() => {
                    setActiveSubject(sub);
                    setIsSubjectModalOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 p-3 text-left rounded-lg transition-colors ${
                    activeSubject === sub 
                    ? 'bg-cyan-900/50 text-cyan-200' 
                    : 'text-cyan-600 hover:bg-cyan-950/50 hover:text-cyan-400'
                  }`}
                >
                  <span className="text-2xl">{getSubjectIcon(sub)}</span>
                  <span className="font-semibold">{sub}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Chat Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 w-full overflow-y-auto bg-[#0a0f18]/80 border border-cyan-900/50 rounded-2xl p-4 md:p-6 mb-4 shadow-[inset_0_0_20px_rgba(8,145,178,0.1)] flex flex-col gap-6"
      >
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-[#2a1c11] to-[#3a2c21] text-[#f4e4bc] border border-[#8b5e34] rounded-br-none shadow-lg'
                  : 'bg-gradient-to-br from-cyan-950 to-blue-950 text-cyan-100 border border-cyan-800 rounded-bl-none shadow-[0_0_15px_rgba(8,145,178,0.2)]'
              }`}
            >
              {msg.role === 'assistant' && <span className="text-cyan-400 text-lg mr-2 block mb-1">🔮 El Oráculo:</span>}
              {msg.content}
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex w-full justify-start">
            <div className="max-w-[85%] p-4 rounded-2xl bg-cyan-950/50 border border-cyan-800 rounded-bl-none flex gap-2 items-center">
              <span className="text-cyan-400 text-lg">🔮</span>
              <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-cyan-300 italic">
                Sondeando el éter...
              </motion.div>
            </div>
          </div>
        )}
      </div>

      {/* Actions and Input Area */}
      <div className="w-full flex flex-col gap-2">
        {messages.length > 1 && (
          <div className="flex justify-end px-2">
            <button 
              onClick={handleCondenseAndClear}
              disabled={isThinking}
              className="px-4 py-1.5 bg-gradient-to-r from-purple-900 to-indigo-900 border border-purple-500/50 text-purple-200 text-sm font-bold rounded-full shadow-[0_0_10px_rgba(147,51,234,0.3)] hover:shadow-[0_0_15px_rgba(147,51,234,0.6)] transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <span>🧠</span> Memorizar Sesión y Limpiar
            </button>
          </div>
        )}
        <div className="w-full bg-[#0a0f18]/90 border border-cyan-900/80 rounded-xl p-3 flex items-end gap-3 shadow-xl">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu consulta al Oráculo... (Enter para enviar, Shift+Enter para nueva línea)"
            className="flex-1 max-h-32 min-h-[50px] bg-transparent text-cyan-50 placeholder-cyan-800/70 resize-none outline-none font-sans text-base p-2"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isThinking}
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white flex items-center justify-center font-bold text-xl shadow-[0_0_15px_rgba(8,145,178,0.4)] hover:shadow-[0_0_25px_rgba(8,145,178,0.6)] hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all flex-shrink-0"
          >
            ✨
          </button>
        </div>
      </div>
      
    </div>
  );
};
