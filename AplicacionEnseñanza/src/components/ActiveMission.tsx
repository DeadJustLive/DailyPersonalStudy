// @use(kind, props)
// @kind(component)
// @props({ mission: "Exercise | undefined" })
import React, { useState, useEffect } from 'react';
import type { Exercise } from '../data/gameState';
import { useAILogger } from '../hooks/useAILogger';
import { useSubjectContext, type SubjectId } from '../hooks/useSubjectContext';
import { useSettings } from '../context/SettingsContext';
import { useGameState } from '../context/GameStateContext';
import { aiService } from '../services/aiService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

const markdownComponents: any = {
  p: ({node, ...props}: any) => <div className="leading-relaxed text-text-main mb-4" {...props} />,
  h1: ({node, ...props}: any) => <h1 className="text-2xl text-primary-glow font-bold mb-4" {...props} />,
  h2: ({node, ...props}: any) => <h2 className="text-xl text-text-light font-bold mb-3 mt-4" {...props} />,
  h3: ({node, ...props}: any) => <h3 className="text-lg text-text-light font-bold mb-2 mt-3" {...props} />,
  code: ({node, inline, className, children, ...props}: any) => {
    return inline ? (
      <code className="bg-white/10 text-primary-glow px-1.5 py-0.5 rounded font-mono text-sm" {...props}>{children}</code>
    ) : (
      <div className="bg-[#1e1e1e] rounded-lg p-4 font-mono text-sm text-[#d4d4d4] border border-[#333] overflow-x-auto mb-4">
        <pre><code {...props}>{children}</code></pre>
      </div>
    );
  },
  ul: ({node, ...props}: any) => <ul className="list-disc pl-5 mb-4 text-text-main space-y-1" {...props} />,
  ol: ({node, ...props}: any) => <ol className="list-decimal pl-5 mb-4 text-text-main space-y-1" {...props} />,
  li: ({node, ...props}: any) => <li className="" {...props} />,
  a: ({node, ...props}: any) => <a className="text-primary-glow hover:underline" {...props} />,
  blockquote: ({node, ...props}: any) => <blockquote className="border-l-2 border-primary-glow pl-4 italic text-primary-dim my-4" {...props} />
};

interface ActiveMissionProps {
  mission: Exercise | undefined;
  // TODO: Pasaremos el roadmap completo o las materias pronto, 
  // por ahora usaremos una constante local simulando el menú lateral
}

export const ActiveMission: React.FC<ActiveMissionProps> = ({ mission: initialMission }) => {
  const { logEvent } = useAILogger();
  const { aiModels } = useSettings();
  const activeModel = aiModels.find(m => m.isDefault)?.name || 'llama3';
  
  const { gameState, setGameState } = useGameState();
  const { roadmaps, activeSubjectId } = gameState;
  const activeSubject = activeSubjectId;
  const { context } = useSubjectContext(activeSubject as SubjectId); 
  const [activeMission, setActiveMission] = useState<Exercise | undefined>(initialMission);
  const [sqlInput, setSqlInput] = useState('');
  
  // Real subjects list from GameState
  const subjectsState = Object.entries(roadmaps).map(([id, levels]) => ({
    id,
    name: id === 'sql' ? 'SQL & Bases de Datos' : id === 'rust' ? 'Rust & Systems' : id,
    missions: levels.flatMap(l => l.exercises)
  }));

  // UI States
  const [isGenerating, setIsGenerating] = useState(false);
  const [feedbackData, setFeedbackData] = useState<{text: string, isCorrect: boolean} | null>(null);

  useEffect(() => {
    if (activeMission) {
      logEvent('MISSION_VIEW', `User is viewing mission: ${activeMission.title} (${activeMission.id})`);
      setSqlInput('');
      setFeedbackData(null);
    }
  }, [activeMission, logEvent]);

  const handleSubmitClick = async (isRequestingTask: boolean = false) => {
    if ((!sqlInput.trim() && !isRequestingTask) || !activeMission) return;
    
    setIsGenerating(true);
    setFeedbackData(null);
    logEvent('MISSION_SUBMIT', `Enviando código para misión: ${activeMission.id} (Pidiendo tarea: ${isRequestingTask})`);

    const res = await aiService.generateFeedback({
      systemPrompt: context,
      schema: activeMission.schema,
      taskDescription: activeMission.description,
      userCode: isRequestingTask ? "" : sqlInput,
      modelIdentifier: activeModel
    });

    setFeedbackData({ text: res.feedback, isCorrect: res.isCorrect });
    logEvent('AI_RESPONSE', `Feedback recibido. ¿Correcto? ${res.isCorrect}`);

    // Append AI response to mission description and update GameState
    const newMessage = isRequestingTask 
      ? `\n\n---\n**🤖 Oráculo (Nueva Tarea):**\n${res.feedback}`
      : `\n\n---\n**🧑‍💻 Tú:**\n\`\`\`\n${sqlInput}\n\`\`\`\n\n**🤖 Oráculo (${res.isCorrect ? 'Misión Superada' : 'Feedback'}):**\n${res.feedback}`;
    
    const newDescription = (activeMission.description || "") + newMessage;

    const updatedMission = { 
      ...activeMission, 
      description: newDescription,
      completed: res.isCorrect ? true : activeMission.completed
    };

    setGameState(prev => {
      const subjectId = prev.activeSubjectId;
      const currentRoadmap = prev.roadmaps[subjectId] || [];
      const newRoadmap = currentRoadmap.map(l => ({
        ...l,
        exercises: l.exercises.map(ex => {
          if (ex.id === activeMission.id) {
            return updatedMission;
          }
          return ex;
        })
      }));
      return { 
        ...prev, 
        roadmaps: {
          ...prev.roadmaps,
          [subjectId]: newRoadmap
        } 
      };
    });

    setActiveMission(updatedMission); // update local state safely outside updater
    if (isRequestingTask || res.isCorrect) {
      setSqlInput('');
    }
    
    setIsGenerating(false);
  };

  return (
    <div className="flex w-full h-[calc(100vh-6rem)] max-w-7xl mx-auto px-4 md:px-6 gap-6">
      
      {/* Left Panel: Subjects & Missions Menu */}
      <aside className="hidden md:flex flex-col w-1/3 glass-panel overflow-y-auto p-4">
        <h2 className="text-xl text-primary-glow font-bold mb-4">Misiones por Materia</h2>
        <div className="flex flex-col gap-4">
          {subjectsState.map(subject => (
            <div key={subject.id} className="bg-brand-bg/40 rounded-lg p-3 border border-white/5">
              <h3 className="font-semibold text-text-light mb-2 flex items-center gap-2">
                <span>{subject.id === 'sql' ? '🗃️' : '🦀'}</span>
                {subject.name}
              </h3>
              <ul className="flex flex-col gap-1 pl-6">
                {subject.missions.length === 0 ? (
                  <li className="text-sm text-text-main italic opacity-60">Sin misiones activas</li>
                ) : (
                  subject.missions.map(m => (
                    <li 
                      key={m.id}
                      onClick={() => {
                        setActiveMission(m);
                        setActiveSubject(subject.id as SubjectId);
                      }}
                      className={`text-sm cursor-pointer p-2 rounded transition-colors flex items-center justify-between ${
                        activeMission?.id === m.id 
                          ? 'bg-primary-glow/20 text-primary-glow' 
                          : 'text-text-main hover:bg-white/10'
                      }`}
                    >
                      <span>{m.title}</span>
                      {m.completed && <span className="text-xs text-primary-glow">✓</span>}
                    </li>
                  ))
                )}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Right Panel: Resolution Unified View */}
      <main className="flex-1 flex flex-col glass-panel overflow-y-auto relative">
        {!activeMission ? (
          <div className="flex-1 flex flex-col p-6 md:p-8 opacity-40 grayscale blur-[1px] select-none pointer-events-none relative overflow-hidden">
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center filter-none opacity-100 grayscale-0 blur-none">
              <div className="bg-brand-bg/90 p-8 rounded-xl border border-brand-border text-center shadow-2xl backdrop-blur-md">
                <span className="text-4xl mb-4 block">🏝️</span>
                <h2 className="text-primary-glow text-2xl font-bold mb-2">No tienes ninguna misión activa</h2>
                <p className="text-text-main max-w-sm">Dirígete al mapa del Archipiélago y selecciona una isla para comenzar tu entrenamiento.</p>
              </div>
            </div>
            
            <div className="flex justify-between items-center pb-6 border-b border-white/5 mb-6">
              <div>
                <div className="h-4 w-24 bg-white/10 rounded mb-2"></div>
                <div className="h-8 w-64 bg-white/10 rounded"></div>
              </div>
              <div className="h-8 w-16 bg-white/10 rounded-full"></div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="bg-white/5 rounded-xl p-5 border border-white/5">
                <div className="h-6 w-32 bg-white/10 rounded mb-4"></div>
                <div className="space-y-2 mb-6">
                  <div className="h-4 w-full bg-white/10 rounded"></div>
                  <div className="h-4 w-full bg-white/10 rounded"></div>
                  <div className="h-4 w-3/4 bg-white/10 rounded"></div>
                </div>
                <div className="h-4 w-48 bg-white/10 rounded mb-2 mt-4"></div>
                <div className="h-2 w-full bg-white/10 rounded-full mb-2"></div>
              </div>

              <div className="flex-1 flex flex-col min-h-[300px]">
                <div className="h-4 w-32 bg-white/10 rounded mb-2"></div>
                <div className="flex-1 min-h-[200px] bg-white/5 rounded-xl border border-white/5"></div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center p-6 border-b border-brand-border shrink-0">
              <div>
                <h2 className="text-primary-glow mb-1 text-sm font-bold uppercase tracking-wider">Misión Activa</h2>
                <h1 className="text-gradient text-2xl md:text-3xl">{activeMission.title}</h1>
              </div>
              <div className="text-right">
                <div className="bg-primary-glow/15 text-primary-glow py-1 px-3 rounded-full text-sm font-semibold whitespace-nowrap">
                  +{activeMission.xpValue} XP
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8 flex flex-col gap-6 overflow-y-auto">
              
              {/* Context / Information Section */}
              <div className="bg-brand-bg/50 rounded-xl p-5 border border-white/5">
                <h3 className="mb-3 flex items-center text-lg text-text-light font-semibold">
                  <span className="inline-block w-2 h-2 bg-primary-glow rounded-full animate-pulse mr-2"></span>
                  Misión Actual
                </h3>
                <div className="markdown-body mb-6">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm, remarkMath]} 
                    rehypePlugins={[rehypeKatex]}
                    components={markdownComponents}
                  >
                    {activeMission.description}
                  </ReactMarkdown>
                </div>
                
                <h4 className="mb-3 text-primary-glow text-sm uppercase tracking-wide">Progreso del Módulo</h4>
                
                {(() => {
                  const activeSubjectData = subjectsState.find(s => s.id === activeSubject);
                  const totalMissions = activeSubjectData?.missions.length || 1;
                  const completedMissions = activeSubjectData?.missions.filter(m => m.completed).length || 0;
                  const progressPercentage = Math.round((completedMissions / totalMissions) * 100);
                  
                  return (
                    <div className="mb-4">
                      <div className="w-full bg-white/5 rounded-full h-3 mb-2 overflow-hidden border border-white/10 relative">
                        <div 
                          className="bg-primary-glow h-3 rounded-full transition-all duration-500 ease-out shadow-[0_0_10px_rgba(102,252,241,0.5)]" 
                          style={{ width: `${progressPercentage}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-text-main font-semibold">Nivel de Maestría</span>
                        <span className="text-xs text-primary-glow font-mono font-bold">{progressPercentage}% ({completedMissions}/{totalMissions})</span>
                      </div>
                    </div>
                  );
                })()}
                
                {activeMission.schema && (
                  <div className="mt-4">
                    <h4 className="mb-2 text-primary-dim text-sm uppercase tracking-wide">Esquema de Datos Detectado</h4>
                    <div className="bg-[#1e1e1e] rounded-lg p-4 font-mono text-sm text-[#d4d4d4] border border-[#333] overflow-x-auto">
                      <pre><code>{activeMission.schema}</code></pre>
                    </div>
                  </div>
                )}
              </div>

              {/* Terminal Section */}
              <div className="flex-1 flex flex-col min-h-[300px]">
                <h4 className="mb-2 text-primary-dim text-sm uppercase tracking-wide">Terminal Código</h4>
                <textarea
                  value={sqlInput}
                  onChange={(e) => setSqlInput(e.target.value)}
                  placeholder="Escribe tu sentencia SQL o código aquí..."
                  disabled={isGenerating}
                  className="flex-1 min-h-[200px] bg-[#1e1e1e] rounded-xl p-5 font-mono text-sm text-[#d4d4d4] border border-[#333] focus:border-primary-glow focus:ring-1 focus:ring-primary-glow outline-none resize-none disabled:opacity-50"
                />
                <div className="mt-4 flex justify-end gap-3">
                  <button
                    onClick={() => handleSubmitClick(true)}
                    disabled={isGenerating}
                    className="flex items-center gap-2 bg-[#2a1c11] text-[#f4e4bc] border border-[#8b5e34] px-4 py-2 rounded-lg font-bold hover:bg-[#3a2c21] transition-colors disabled:opacity-50"
                    title="Solicita una nueva tarea o pista al Oráculo si no sabes cómo empezar"
                  >
                    <span>🔮</span> Pedir Desafío / Pista
                  </button>
                  <button
                    onClick={() => handleSubmitClick(false)}
                    disabled={!sqlInput.trim() || isGenerating}
                    className="flex items-center gap-2 bg-primary-glow text-brand-bg px-6 py-2 rounded-lg font-bold disabled:opacity-50 transition-transform active:scale-95"
                  >
                    {isGenerating && <span className="inline-block w-4 h-4 border-2 border-brand-bg border-t-transparent rounded-full animate-spin"></span>}
                    {isGenerating ? 'Evaluando...' : 'Ejecutar y Evaluar'}
                  </button>
                </div>
              </div>

              {/* Console Results Section (Feedback IA) */}
              {isGenerating ? (
                <div className="mt-2 p-5 rounded-xl border border-primary-dim/30 bg-white/5 flex flex-col gap-3">
                  <h4 className="text-sm uppercase tracking-wide font-bold text-primary-dim flex items-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-primary-glow border-t-transparent rounded-full animate-spin"></span>
                    Analizando código con {activeModel}...
                  </h4>
                  <div className="space-y-2 mt-2">
                    <div className="h-2 bg-primary-glow/20 rounded w-full animate-pulse"></div>
                    <div className="h-2 bg-primary-glow/20 rounded w-5/6 animate-pulse" style={{ animationDelay: '150ms' }}></div>
                    <div className="h-2 bg-primary-glow/20 rounded w-4/6 animate-pulse" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              ) : feedbackData ? (
                <div className={`mt-2 p-5 rounded-xl border ${feedbackData.isCorrect ? 'bg-primary-glow/10 border-primary-glow' : 'bg-accent-red/10 border-accent-red'}`}>
                  <h4 className={`mb-3 text-sm uppercase tracking-wide font-bold flex items-center gap-2 ${feedbackData.isCorrect ? 'text-primary-glow' : 'text-accent-red'}`}>
                    <span>{feedbackData.isCorrect ? '✅' : '❌'}</span>
                    {feedbackData.isCorrect ? 'Misión Superada' : 'Análisis del Game Master'}
                  </h4>
                  <div className="markdown-body">
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm, remarkMath]} 
                      rehypePlugins={[rehypeKatex]}
                      components={markdownComponents}
                    >
                      {feedbackData.text}
                    </ReactMarkdown>
                  </div>
                </div>
              ) : null}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
