import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiService } from '../services/aiService';

type TestState = 'intro' | 'asking' | 'evaluating' | 'feedback' | 'finished';
type Difficulty = 'Basica' | 'Intermedia' | 'Avanzada';

export const PlacementTest: React.FC<{
  subjectName: string;
  isPrestige?: boolean;
  onComplete: (level: string, diagnosticText: string) => void;
  onCancel: () => void;
}> = ({ subjectName, isPrestige, onComplete, onCancel }) => {
  const [testState, setTestState] = useState<TestState>('intro');
  const [difficulty, setDifficulty] = useState<Difficulty>('Basica');
  const [questionCount, setQuestionCount] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<{isCorrect: boolean, text: string, achievement?: {title: string, description: string, icon: string}} | null>(null);
  
  // History to compile at the end
  const [history, setHistory] = useState<{q: string, a: string, isCorrect: boolean}[]>([]);

  const fetchQuestion = async (diff: Difficulty) => {
    setTestState('evaluating');
    const q = await aiService.generateDiagnosticQuestion(subjectName, diff, isPrestige);
    setCurrentQuestion(q);
    setTestState('asking');
  };

  const handleStart = () => {
    fetchQuestion('Basica');
  };

  const handleSubmitAnswer = async () => {
    setTestState('evaluating');
    const result = await aiService.evaluateDiagnosticAnswer(currentQuestion, answer);
    
    setFeedback({ 
      isCorrect: result.isCorrect, 
      text: result.feedback,
      achievement: result.achievement 
    });
    setHistory(prev => [...prev, { q: currentQuestion, a: answer, isCorrect: result.isCorrect }]);
    setTestState('feedback');
  };

  const handleNextStep = () => {
    if (questionCount >= 5) {
      setTestState('finished');
      return;
    }

    // Determine next difficulty (scale up to Avanzada)
    let nextDiff: Difficulty = difficulty;
    if (feedback?.isCorrect) {
      if (difficulty === 'Basica') nextDiff = 'Intermedia';
      else if (difficulty === 'Intermedia') nextDiff = 'Avanzada';
    } else {
      if (difficulty === 'Avanzada') nextDiff = 'Intermedia';
      else if (difficulty === 'Intermedia') nextDiff = 'Basica';
    }

    setDifficulty(nextDiff);
    setQuestionCount(prev => prev + 1);
    setAnswer('');
    fetchQuestion(nextDiff);
  };

  const handleFinish = () => {
    const diagnosticText = history.map((h, i) => 
      `Pregunta ${i+1}: ${h.q}\nRespuesta: ${h.a}\nResultado: ${h.isCorrect ? 'Correcto' : 'Incorrecto'}`
    ).join('\n\n');
    
    const correctCount = history.filter(h => h.isCorrect).length;
    let level = 'Principiante';
    if (correctCount === 2) level = 'Intermedio';
    if (correctCount === 3) level = 'Avanzado';

    onComplete(level, diagnosticText);
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-2xl w-full bg-brand-bg border border-brand-border rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-brand-border/50 bg-white/5 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-primary-glow flex items-center gap-3">
            <span>⚔️</span> Prueba de Rango: {subjectName}
          </h2>
          {testState !== 'intro' && testState !== 'finished' && (
            <div className="flex flex-col items-center gap-1 bg-black/40 border border-brand-border px-4 py-2 rounded-lg shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]">
              <span className="text-[10px] uppercase font-bold text-primary-dim tracking-widest">Ronda</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((q) => (
                  <div 
                    key={q} 
                    className={`w-3 h-3 rotate-45 transition-all duration-300 ${
                      q < questionCount ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]' :
                      q === questionCount ? 'bg-primary-glow shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse' :
                      'bg-[#1a2332] border border-white/10'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 min-h-[300px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            
            {testState === 'intro' && (
              <motion.div key="intro" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
                <p className="text-text-main text-lg leading-relaxed text-center">
                  Antes de forjar tu archipiélago de conocimiento, el Game Master pondrá a prueba tu nivel real.<br/><br/>
                  Te haré un máximo de <strong>5 preguntas rápidas</strong>. Si respondes bien, la dificultad subirá. Si fallas, ajustaré el mapa para enseñarte las bases. Al lograr respuestas excepcionales, ¡podrías desbloquear Logros Épicos!
                </p>
                <div className="mt-8 flex justify-center gap-4">
                  <button onClick={onCancel} className="px-6 py-2 rounded-lg text-text-main hover:text-white transition-colors">Retirada</button>
                  <button onClick={handleStart} className="px-6 py-2 rounded-lg font-bold bg-primary-glow text-black hover:bg-primary-glow/80 shadow-[0_0_15px_rgba(74,222,128,0.3)]">Comenzar Prueba</button>
                </div>
              </motion.div>
            )}

            {testState === 'evaluating' && (
              <motion.div key="evaluating" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-t-primary-glow border-r-primary-glow border-b-transparent border-l-transparent rounded-full animate-spin" />
                <p className="text-primary-dim font-mono animate-pulse">El Game Master está procesando...</p>
              </motion.div>
            )}

            {testState === 'asking' && (
              <motion.div key="asking" initial={{opacity:0, x: 20}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-20}} className="flex flex-col h-full w-full">
                <div className="bg-white/5 p-4 rounded-lg border border-brand-border mb-4">
                  <span className="text-xs text-primary-dim font-bold uppercase mb-2 block">Dificultad: {difficulty}</span>
                  <p className="text-text-light font-mono text-lg">{currentQuestion}</p>
                </div>
                
                <textarea
                  id="diagnostic-textarea"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Escribe tu código o respuesta aquí..."
                  className="w-full h-32 bg-black/40 border border-brand-border rounded-t-xl p-4 text-text-light font-mono text-sm focus:outline-none focus:border-primary-glow/50 resize-none"
                />
                
                <div className="flex items-center gap-1 overflow-x-auto p-2 bg-brand-bg/80 border-x border-b border-brand-border rounded-b-xl hide-scrollbar mb-4">
                  {['<', '>', '{', '}', '[', ']', '(', ')', '/', '"', "'", 'Tab', '←', '→', '↑', '↓'].map((symbol) => (
                    <button
                      key={symbol}
                      type="button"
                      className="px-3 py-2 bg-white/5 hover:bg-white/10 active:bg-primary-glow/20 border border-brand-border rounded-md text-text-light font-mono text-sm shrink-0 transition-colors"
                      onClick={(e) => {
                        e.preventDefault();
                        const textarea = document.getElementById('diagnostic-textarea') as HTMLTextAreaElement;
                        if (!textarea) return;
                        const start = textarea.selectionStart;
                        const end = textarea.selectionEnd;
                        let insertText = symbol;
                        if (symbol === 'Tab') insertText = '  ';
                        if (['←', '→', '↑', '↓'].includes(symbol)) {
                          if (symbol === '←' && start > 0) textarea.setSelectionRange(start - 1, start - 1);
                          if (symbol === '→') textarea.setSelectionRange(start + 1, start + 1);
                          textarea.focus();
                          return;
                        }
                        const newValue = answer.substring(0, start) + insertText + answer.substring(end);
                        setAnswer(newValue);
                        setTimeout(() => {
                          textarea.focus();
                          textarea.setSelectionRange(start + insertText.length, start + insertText.length);
                        }, 10);
                      }}
                    >
                      {symbol}
                    </button>
                  ))}
                </div>

                <div className="flex justify-end mt-auto">
                  <button 
                    onClick={handleSubmitAnswer}
                    disabled={answer.length < 2}
                    className="px-6 py-2 rounded-lg font-bold bg-primary-glow text-black hover:bg-primary-glow/80 disabled:opacity-50"
                  >
                    Enviar Respuesta
                  </button>
                </div>
              </motion.div>
            )}

            {testState === 'feedback' && feedback && (
              <motion.div key="feedback" initial={{opacity:0, scale: 0.9}} animate={{opacity:1, scale: 1}} exit={{opacity:0}} className="flex flex-col items-center text-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl mb-4 ${feedback.isCorrect ? 'bg-green-500/20 text-green-400 border border-green-500' : 'bg-red-500/20 text-red-400 border border-red-500'}`}>
                  {feedback.isCorrect ? '✓' : '✗'}
                </div>
                <h3 className={`text-2xl font-bold mb-2 ${feedback.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                  {feedback.isCorrect ? '¡Correcto!' : 'Respuesta Incorrecta'}
                </h3>
                <p className="text-text-main mb-6 max-w-md">{feedback.text}</p>
                
                {feedback.achievement && (
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mb-8 p-4 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-xl flex items-center gap-4 max-w-md"
                  >
                    <span className="text-4xl drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]">
                      {feedback.achievement.icon || '🏆'}
                    </span>
                    <div className="text-left">
                      <p className="text-xs text-yellow-500 font-bold uppercase tracking-wider mb-1">¡Nuevo Logro Desbloqueado!</p>
                      <h4 className="text-white font-bold">{feedback.achievement.title}</h4>
                      <p className="text-text-main text-sm">{feedback.achievement.description}</p>
                    </div>
                  </motion.div>
                )}

                <button 
                  onClick={handleNextStep}
                  className="px-8 py-2 rounded-lg font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  {questionCount >= 5 ? 'Ver Resultados' : 'Siguiente Pregunta'}
                </button>
              </motion.div>
            )}

            {testState === 'finished' && (
              <motion.div key="finished" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="text-center">
                <span className="text-6xl block mb-4">🏆</span>
                <h3 className="text-2xl font-bold text-primary-glow mb-2">Evaluación Completada</h3>
                <p className="text-text-main mb-8">El Game Master ha analizado tus respuestas y está listo para forjar un currículo personalizado a tu medida.</p>
                <button 
                  onClick={handleFinish}
                  className="px-8 py-3 rounded-lg font-bold bg-primary-glow text-black hover:bg-primary-glow/80 shadow-[0_0_20px_rgba(74,222,128,0.4)]"
                >
                  Generar Archipiélago
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
