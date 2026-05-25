import React, { useState } from 'react';
import { useVault } from '../context/VaultContext';
import { aiService } from '../services/aiService';
import { useGameState } from '../context/GameStateContext';

export const ReviewView: React.FC = () => {
  const { documents } = useVault();
  const { setGameState } = useGameState();
  
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<'selection' | 'generating' | 'playing' | 'results'>('selection');
  
  const [questions, setQuestions] = useState<{q: string, a: string}[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<{isCorrect: boolean, text: string} | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [score, setScore] = useState(0);

  const toggleDocSelection = (id: string) => {
    const newSet = new Set(selectedDocs);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedDocs(newSet);
  };

  const handleGenerateTest = async () => {
    if (selectedDocs.size === 0) return;
    setStatus('generating');

    const selectedContent = documents
      .filter(d => selectedDocs.has(d.id))
      .map(d => `[Documento: ${d.name}]\n${d.content}`)
      .join('\n\n');

    // Extraer subject principal de los tags o usar "Varios"
    const tags = documents.filter(d => selectedDocs.has(d.id)).flatMap(d => d.tags || []);
    const mainSubject = tags.length > 0 ? tags[0] : 'Conocimiento General';

    const test = await aiService.generateReviewTest(mainSubject, selectedContent);
    setQuestions(test.questions);
    setCurrentQIndex(0);
    setScore(0);
    setStatus('playing');
  };

  const handleSubmitAnswer = async () => {
    if (!userAnswer.trim()) return;
    setIsEvaluating(true);

    const currentQ = questions[currentQIndex].q;
    const result = await aiService.evaluateDiagnosticAnswer(currentQ, userAnswer);

    setFeedback({ isCorrect: result.isCorrect, text: result.feedback });
    if (result.isCorrect) setScore(s => s + 1);
    setIsEvaluating(false);
  };

  const handleNextQuestion = () => {
    setFeedback(null);
    setUserAnswer('');
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      setStatus('results');
      // Award XP
      const xpGained = score * 50;
      if (xpGained > 0) {
        setGameState(prev => ({
          ...prev,
          player: {
            ...prev.player,
            xp: prev.player.xp + xpGained
          }
        }));
      }
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto p-4 md:p-8 font-sans">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-900 to-purple-900 border-2 border-indigo-500 flex items-center justify-center text-3xl shadow-[0_0_15px_rgba(99,102,241,0.5)]">
          ⚔️
        </div>
        <div>
          <h1 className="text-3xl font-bold text-text-light">Sala de Entrenamiento</h1>
          <p className="text-text-main">La magia sin repaso se marchita. Pon a prueba tus pergaminos.</p>
        </div>
      </div>

      {status === 'selection' && (
        <div className="flex-1 overflow-y-auto pr-2 pb-24">
          <h2 className="text-xl font-bold text-indigo-400 mb-4">Selecciona los pergaminos a repasar</h2>
          
          {documents.length === 0 ? (
            <div className="glass-panel p-8 text-center border-dashed border-2 border-brand-border">
              <span className="text-4xl block mb-4">📚</span>
              <p className="text-text-light text-lg">Tu bóveda está vacía.</p>
              <p className="text-text-main text-sm mt-2">Guarda apuntes sobre tus materias primero para poder entrenar con ellos.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map(doc => (
                <div 
                  key={doc.id}
                  onClick={() => toggleDocSelection(doc.id)}
                  className={`glass-panel p-4 cursor-pointer transition-all duration-300 border-l-4 ${
                    selectedDocs.has(doc.id) 
                    ? 'border-l-indigo-500 bg-white/10 scale-[1.02]' 
                    : 'border-l-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-text-light flex items-center gap-2">
                        {selectedDocs.has(doc.id) ? <span className="text-indigo-400">☑️</span> : <span className="text-gray-500">⬜</span>}
                        {doc.name}
                      </h3>
                      {doc.tags && doc.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {doc.tags.map(tag => (
                            <span key={tag} className="text-xs px-2 py-1 bg-brand-bg rounded-md text-indigo-300 border border-indigo-900">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {documents.length > 0 && (
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleGenerateTest}
                disabled={selectedDocs.size === 0}
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Forjar Entrenamiento ({selectedDocs.size})
              </button>
            </div>
          )}
        </div>
      )}

      {status === 'generating' && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-6"></div>
          <h2 className="text-2xl font-bold text-text-light mb-2">Invocando el Examen...</h2>
          <p className="text-text-main text-center max-w-md">El Oráculo está leyendo tus pergaminos y formulando preguntas que pondrán a prueba tu retención real.</p>
        </div>
      )}

      {status === 'playing' && questions.length > 0 && (
        <div className="flex-1 flex flex-col gap-6 max-w-3xl mx-auto w-full pb-24">
          <div className="flex justify-between items-center mb-2">
            <span className="text-indigo-400 font-bold tracking-widest uppercase text-sm">
              Pregunta {currentQIndex + 1} de {questions.length}
            </span>
            <span className="text-text-main font-mono text-sm">
              Aciertos: {score}
            </span>
          </div>

          <div className="glass-panel p-6 md:p-8 border border-indigo-900/50">
            <h3 className="text-xl md:text-2xl font-bold text-text-light font-serif mb-6 leading-relaxed">
              {questions[currentQIndex].q}
            </h3>

            {feedback ? (
              <div className={`p-4 rounded-lg border ${feedback.isCorrect ? 'bg-green-900/20 border-green-500/50' : 'bg-red-900/20 border-red-500/50'}`}>
                <h4 className={`font-bold mb-2 ${feedback.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                  {feedback.isCorrect ? '¡Correcto!' : 'La magia falló'}
                </h4>
                <p className="text-text-light text-sm">{feedback.text}</p>
                <button
                  onClick={handleNextQuestion}
                  className="mt-4 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors w-full"
                >
                  Continuar
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <textarea
                  value={userAnswer}
                  onChange={e => setUserAnswer(e.target.value)}
                  placeholder="Tu respuesta (Concepto o Código)..."
                  className="w-full min-h-[120px] p-4 bg-brand-bg/80 border border-brand-border rounded-lg text-text-light focus:outline-none focus:border-indigo-500 resize-y font-mono"
                  disabled={isEvaluating}
                />
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!userAnswer.trim() || isEvaluating}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {isEvaluating ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span> : 'Responder'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {status === 'results' && (
        <div className="flex-1 flex flex-col items-center justify-center text-center pb-24">
          <div className="text-6xl mb-6">{score === questions.length ? '🏆' : '📚'}</div>
          <h2 className="text-3xl font-bold text-text-light mb-2">Entrenamiento Completado</h2>
          <p className="text-text-main text-lg mb-8">
            Respondiste correctamente <span className="text-indigo-400 font-bold">{score}</span> de {questions.length} preguntas.
          </p>
          
          <div className="glass-panel p-6 mb-8 w-full max-w-sm mx-auto">
            <h3 className="font-bold text-text-light mb-2">Recompensas</h3>
            <p className="text-cyan-400 font-bold text-xl">+{score * 50} XP</p>
          </div>

          <button
            onClick={() => {
              setStatus('selection');
              setQuestions([]);
              setSelectedDocs(new Set());
            }}
            className="px-8 py-3 bg-brand-surface border border-brand-border hover:border-indigo-500 text-text-light font-medium rounded-xl transition-all"
          >
            Volver a la Sala
          </button>
        </div>
      )}
    </div>
  );
};
