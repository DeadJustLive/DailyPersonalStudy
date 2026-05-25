import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GM_PHRASES = [
  "Consultando los tomos antiguos de la Bóveda...",
  "Calculando la ruta óptima de aprendizaje...",
  "Inyectando maná en las islas de conocimiento...",
  "Sintetizando ejercicios adaptativos...",
  "Despertando a los guardianes del código...",
  "Alineando los vectores de similitud...",
];

export const GenerationLoading: React.FC<{ progress: number; total: number }> = ({ progress, total }) => {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex(i => (i + 1) % GM_PHRASES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-brand-bg flex flex-col items-center justify-center p-6">
      <div className="absolute inset-0 bg-primary-glow/5 opacity-50 blur-3xl rounded-full" />
      
      <motion.div 
        animate={{ scale: [0.95, 1.05, 0.95], opacity: [0.8, 1, 0.8] }}
        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        className="w-32 h-32 mb-12 relative flex items-center justify-center"
      >
        <div className="absolute inset-0 border-4 border-primary-glow/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-t-primary-glow border-r-primary-glow border-b-transparent border-l-transparent rounded-full animate-spin" />
        <span className="text-3xl font-bold text-primary-glow font-mono">
          {Math.round((progress / Math.max(total, 1)) * 100)}%
        </span>
      </motion.div>

      <h2 className="text-2xl font-bold text-text-light mb-4">
        Creando tu Archipiélago
      </h2>
      
      <div className="h-8 relative w-full max-w-sm text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={phraseIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-primary-dim italic absolute w-full"
          >
            {GM_PHRASES[phraseIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="mt-12 text-text-main font-mono text-sm tracking-widest uppercase bg-white/5 px-6 py-2 rounded-full border border-brand-border">
        Islas Forjadas: <span className="text-primary-glow font-bold">{progress}</span> / {total}
      </div>
    </div>
  );
};
