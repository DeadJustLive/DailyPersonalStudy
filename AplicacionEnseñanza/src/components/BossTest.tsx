import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiService } from '../services/aiService';
import { useGameState } from '../context/GameStateContext';
import { ConceptNotebook } from './ConceptNotebook';

interface BossTestProps {
  subjectName: string;
  onComplete: (xpEarned: number) => void;
  onFail: () => void;
  onCancel: () => void;
}

export const BossTest: React.FC<BossTestProps> = ({ subjectName, onComplete, onFail, onCancel }) => {
  const { gameState } = useGameState();
  const [testState, setTestState] = useState<'loading' | 'asking' | 'evaluating' | 'feedback' | 'finished'>('loading');
  const [questions, setQuestions] = useState<{q: string, a: string}[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [showNotebook, setShowNotebook] = useState(false);
  const [feedback, setFeedback] = useState<{isCorrect: boolean, text: string, achievement?: any} | null>(null);

  useEffect(() => {
    const initBoss = async () => {
      setTestState('loading');
      // Generate 10 questions for the boss fight
      const res = await aiService.generateBossTest(subjectName);
      if (res.questions && res.questions.length > 0) {
        // Enforce max 10
        setQuestions(res.questions.slice(0, 10));
        setTestState('asking');
      } else {
        // Fallback if AI fails
        setQuestions([
          { q: '¿Qué significa SQL?', a: 'Structured Query Language' },
          { q: '¿Cuál es la diferencia entre INNER JOIN y LEFT JOIN?', a: 'INNER requiere match, LEFT trae todo de la izquierda' }
        ]);
        setTestState('asking');
      }
    };
    initBoss();
  }, [subjectName]);

  const handleOpenNotebook = () => {
    if (hearts > 0) {
      if (window.confirm('Abrir el Cuaderno de la Verdad consumirá 1 ❤️. ¿Estás seguro?')) {
        setHearts(prev => prev - 1);
        setShowNotebook(true);
      }
    } else {
      alert('¡No te quedan corazones! Confía en tu intuición.');
    }
  };

  const handleSubmit = async () => {
    if (!userAnswer.trim()) return;
    setTestState('evaluating');
    
    const currentQ = questions[currentIndex].q;
    const result = await aiService.evaluateDiagnosticAnswer(currentQ, userAnswer);
    
    setFeedback({
      isCorrect: result.isCorrect,
      text: result.feedback,
      achievement: result.achievement
    });
    if (result.isCorrect) {
      setScore(prev => prev + 1);
    }
    setTestState('feedback');
  };

  const handleNext = () => {
    if (hearts <= 0) {
      onFail();
      return;
    }
    
    if (currentIndex + 1 >= questions.length) {
      setTestState('finished');
    } else {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer('');
      setFeedback(null);
      setTestState('asking');
    }
  };

  const handleFinish = () => {
    const xp = score * 50; // 50 XP per correct boss answer
    onComplete(xp);
  };

  if (testState === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-red-400 font-bold font-mono animate-pulse">Invocando al Jefe Final...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#05050a] rounded-2xl overflow-hidden relative border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.1)]">
      {/* HUD Header */}
      <div className="flex justify-between items-center p-4 bg-gradient-to-r from-red-900/40 to-black border-b border-red-500/30">
        <div className="flex items-center gap-4">
          <button onClick={onCancel} className="text-red-400 hover:text-white transition-colors">
            ↤ Huir
          </button>
          <h2 className="text-xl font-bold text-red-500 font-mono tracking-widest uppercase shadow-red-500 drop-shadow-md">
            Batalla Final: {subjectName}
          </h2>
        </div>
        
        {/* Hearts Container */}
        <div className="flex items-center gap-6">
          <button 
            onClick={handleOpenNotebook}
            className="flex items-center gap-2 px-3 py-1 bg-brand-bg border border-brand-border rounded-lg hover:border-primary-glow hover:text-primary-glow transition-colors text-sm font-mono text-text-main"
          >
            <span>📖</span> Cuaderno
          </button>
          
          <div className="flex gap-2">
            {[1, 2, 3].map((h) => (
              <motion.span 
                key={h}
                animate={{ scale: h <= hearts ? [1, 1.2, 1] : 1, opacity: h <= hearts ? 1 : 0.2 }}
                transition={{ duration: 0.5, repeat: h <= hearts ? Infinity : 0, repeatDelay: 2 }}
                className={`text-2xl ${h <= hearts ? 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-gray-600 grayscale'}`}
              >
                ❤️
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-y-auto flex flex-col relative">
        <AnimatePresence mode="wait">
          {testState === 'asking' && (
            <motion.div key="asking" initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className="flex-1 flex flex-col max-w-3xl mx-auto w-full">
              <div className="mb-4 text-red-500 font-mono text-sm tracking-widest">
                Ataque {currentIndex + 1} de {questions.length}
              </div>
              <h3 className="text-2xl font-bold text-white mb-8 leading-relaxed">
                {questions[currentIndex].q}
              </h3>
              
              <div className="flex-1">
                <textarea 
                  className="w-full h-40 bg-black/50 border border-brand-border rounded-xl p-4 text-text-main focus:border-red-500 focus:outline-none transition-colors resize-none font-mono text-sm"
                  placeholder="Escribe tu defensa aquí..."
                  value={userAnswer}
                  onChange={e => setUserAnswer(e.target.value)}
                  autoFocus
                />
              </div>

              <button 
                onClick={handleSubmit}
                disabled={!userAnswer.trim()}
                className="mt-6 w-full py-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:hover:bg-red-600 text-white font-bold rounded-xl transition-all font-mono tracking-widest uppercase"
              >
                Lanzar Respuesta
              </button>
            </motion.div>
          )}

          {testState === 'evaluating' && (
            <motion.div key="evaluating" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex-1 flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-red-400 font-mono">El Jefe está evaluando tu respuesta...</p>
            </motion.div>
          )}

          {testState === 'feedback' && feedback && (
            <motion.div key="feedback" initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} exit={{opacity:0}} className="flex-1 flex flex-col items-center justify-center text-center">
              <div className={`text-6xl mb-6 ${feedback.isCorrect ? 'text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}>
                {feedback.isCorrect ? '🛡️' : '💥'}
              </div>
              <h3 className={`text-3xl font-bold mb-4 ${feedback.isCorrect ? 'text-green-400' : 'text-red-500'}`}>
                {feedback.isCorrect ? '¡Defensa Exitosa!' : '¡Impacto Crítico Recibido!'}
              </h3>
              <p className="text-text-main text-lg max-w-xl mb-8 leading-relaxed">
                {feedback.text}
              </p>

              {feedback.achievement && (
                <div className="mb-8 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex items-center gap-4 text-left">
                  <span className="text-4xl">{feedback.achievement.icon}</span>
                  <div>
                    <h4 className="text-yellow-500 font-bold">Logro: {feedback.achievement.title}</h4>
                    <p className="text-white text-sm">{feedback.achievement.description}</p>
                  </div>
                </div>
              )}

              <button 
                onClick={handleNext}
                className={`px-8 py-3 rounded-xl font-bold text-white transition-all ${feedback.isCorrect ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'}`}
              >
                {hearts <= 0 ? 'Fin de la Partida' : (currentIndex + 1 >= questions.length ? 'Ver Resultados' : 'Siguiente Ataque')}
              </button>
            </motion.div>
          )}

          {testState === 'finished' && (
            <motion.div key="finished" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} className="flex-1 flex flex-col items-center justify-center text-center">
              <h2 className="text-4xl font-bold text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)] mb-4">¡JEFE DERROTADO!</h2>
              <p className="text-xl text-white mb-2">Has sobrevivido a la Batalla Final.</p>
              <div className="flex gap-8 my-8">
                <div className="bg-black/50 p-6 rounded-2xl border border-brand-border">
                  <p className="text-text-dim text-sm uppercase tracking-widest mb-2">Respuestas Correctas</p>
                  <p className="text-4xl font-bold text-primary-glow">{score} / {questions.length}</p>
                </div>
                <div className="bg-black/50 p-6 rounded-2xl border border-brand-border">
                  <p className="text-text-dim text-sm uppercase tracking-widest mb-2">Corazones Restantes</p>
                  <p className="text-4xl font-bold text-red-500">{hearts}</p>
                </div>
              </div>
              <button 
                onClick={handleFinish}
                className="px-12 py-4 bg-primary-glow text-black font-bold text-xl rounded-xl hover:scale-105 transition-transform drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]"
              >
                Reclamar Recompensas
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Render Concept Notebook Modal if active */}
      <AnimatePresence>
        {showNotebook && (
          <ConceptNotebook 
            concepts={gameState.concepts} 
            onClose={() => setShowNotebook(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};
