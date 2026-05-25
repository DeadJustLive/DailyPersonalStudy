// @use(kind, props)
// @kind(component)
// @props({ mission: "Exercise | undefined" })
import React, { useState, useEffect } from 'react';
import type { Exercise } from '../data/gameState';
import { useAILogger } from '../hooks/useAILogger';
import { useSubjectContext, type SubjectId } from '../hooks/useSubjectContext';
import { useSettings } from '../context/SettingsContext';
import { useGameState } from '../context/GameStateContext';
import { useVault } from '../context/VaultContext';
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
  const { addDocument } = useVault();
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
  const [messages, setMessages] = useState<{role: 'user'|'assistant', content: string}[]>([]);
  const [inputMode, setInputMode] = useState<'chat'|'code'>('chat');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  useEffect(() => {
    if (activeMission) {
      logEvent('MISSION_VIEW', `User is viewing mission: ${activeMission.title} (${activeMission.id})`);
      setSqlInput('');
      setMessages([]);
    }
  }, [activeMission, logEvent]);

  const handleSubmitClick = async () => {
    if (!sqlInput.trim() || !activeMission || isGenerating) return;
    
    setIsGenerating(true);
    const userMessageContent = inputMode === 'code' ? `\`\`\`sql\n${sqlInput}\n\`\`\`` : sqlInput;
    const newMessages = [...messages, { role: 'user' as const, content: userMessageContent }];
    setMessages(newMessages);
    setSqlInput('');
    logEvent('MISSION_SUBMIT', `Enviando mensaje/código para misión: ${activeMission.id}`);

    const res = await aiService.evaluateMissionChat(
      newMessages,
      context,
      activeMission.description,
      activeMission.schema,
      activeModel
    );

    const updatedMessages = [...newMessages, { role: 'assistant' as const, content: res.feedback }];
    
    if (res.isCorrect) {
      // Marcar misión como completada en estado y en local
      const updatedMission = { ...activeMission, completed: true };
      setGameState(prev => {
        const subjectId = prev.activeSubjectId;
        const currentRoadmap = prev.roadmaps[subjectId] || [];
        const newRoadmap = currentRoadmap.map(l => ({
          ...l,
          exercises: l.exercises.map(ex => ex.id === activeMission.id ? updatedMission : ex)
        }));
        return { ...prev, roadmaps: { ...prev.roadmaps, [subjectId]: newRoadmap } };
      });
      setActiveMission(updatedMission);
      // Agregar un flag en el mensaje para identificar que es el de victoria
      updatedMessages[updatedMessages.length - 1] = { 
        role: 'assistant', 
        content: res.feedback + '\n\n[VICTORY_FLAG]' 
      };
    }

    setMessages(updatedMessages);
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
                        setGameState(prev => ({ ...prev, activeSubjectId: subject.id }));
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

              {/* Chat and Editor Section */}
              <div className="flex-1 flex flex-col min-h-[450px] border border-cyan-900/50 rounded-xl overflow-hidden bg-[#0a0f18]/80 shadow-[inset_0_0_20px_rgba(8,145,178,0.1)]">
                
                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                  {messages.length === 0 && (
                    <div className="text-center text-cyan-600/50 mt-10 italic max-w-sm mx-auto">
                      <p className="text-4xl mb-2">🔮</p>
                      El Oráculo espera tu primer movimiento. Puedes enviar una consulta Socrática o directamente tu solución en código.
                    </div>
                  )}
                  {messages.map((msg, i) => {
                     const isVictory = msg.content.includes('[VICTORY_FLAG]');
                     const cleanContent = msg.content.replace('[VICTORY_FLAG]', '').trim();
                     return (
                        <div key={i} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                           <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                             msg.role === 'user'
                               ? 'bg-gradient-to-br from-[#2a1c11] to-[#3a2c21] text-[#f4e4bc] border border-[#8b5e34] rounded-br-none shadow-lg'
                               : isVictory 
                                  ? 'bg-primary-glow/10 border-primary-glow text-cyan-100 rounded-bl-none shadow-[0_0_15px_rgba(8,145,178,0.2)]'
                                  : 'bg-gradient-to-br from-cyan-950 to-blue-950 text-cyan-100 border border-cyan-800 rounded-bl-none shadow-[0_0_15px_rgba(8,145,178,0.2)]'
                           }`}>
                              {msg.role === 'assistant' && <span className="text-cyan-400 text-sm font-bold mr-2 block mb-2">{isVictory ? '✅ Misión Superada:' : '🔮 El Oráculo:'}</span>}
                              <div className="markdown-body text-sm">
                                <ReactMarkdown 
                                  remarkPlugins={[remarkGfm, remarkMath]} 
                                  rehypePlugins={[rehypeKatex]}
                                  components={markdownComponents}
                                >
                                  {cleanContent}
                                </ReactMarkdown>
                              </div>

                              {msg.role === 'assistant' && !isVictory && i === messages.length - 1 && (
                                <div className="mt-4 pt-4 border-t border-accent-red/20 flex justify-end">
                                  <button
                                    onClick={() => {
                                      const newError = {
                                        id: `err-${Date.now()}`,
                                        symptom: 'Intentos fallidos previos',
                                        cause: 'Identificado por el Oráculo',
                                        fix: cleanContent,
                                        timestamp: new Date().toISOString()
                                      };
                                      setGameState(prev => ({
                                        ...prev,
                                        learnErrors: [...(prev.learnErrors || []), newError]
                                      }));
                                      alert('¡Cicatriz anotada en tu Libro de Errores! El Oráculo lo recordará.');
                                    }}
                                    className="text-xs bg-accent-red/20 text-accent-red px-4 py-2 rounded font-bold hover:bg-accent-red/30 transition-colors"
                                  >
                                    🩸 Anotar en Libro de Errores (Cicatriz)
                                  </button>
                                </div>
                              )}

                              {isVictory && i === messages.length - 1 && (
                                <div className="mt-4 pt-4 border-t border-primary-glow/20 flex justify-end">
                                  <button
                                    onClick={async () => {
                                      setIsSynthesizing(true);
                                      // Obtener el último mensaje del usuario para usarlo como código exitoso
                                      const userCode = messages[messages.length - 2]?.content || '';
                                      const markdown = await aiService.synthesizeLearning(activeMission.description, userCode);
                                      await addDocument({
                                        name: `Misión: ${activeMission.title}`,
                                        size: markdown.length,
                                        type: 'synthesis',
                                        content: markdown,
                                        tags: ['apunte', 'auto-generado', activeSubject as string]
                                      });
                                      setIsSynthesizing(false);
                                      alert('¡Aprendizaje sintetizado y guardado en tu Bóveda (Grimorio)!');
                                    }}
                                    disabled={isSynthesizing}
                                    className="text-xs bg-primary-glow/20 text-primary-glow px-4 py-2 rounded font-bold hover:bg-primary-glow/30 transition-colors flex items-center gap-2"
                                  >
                                    {isSynthesizing ? '✨ Sintetizando...' : '✨ Sintetizar Aprendizaje al Grimorio'}
                                  </button>
                                </div>
                              )}
                           </div>
                        </div>
                     )
                  })}
                  {isGenerating && (
                    <div className="flex w-full justify-start">
                      <div className="max-w-[85%] p-4 rounded-2xl bg-cyan-950/50 border border-cyan-800 rounded-bl-none flex gap-2 items-center">
                        <span className="text-cyan-400 text-lg">🔮</span>
                        <div className="text-cyan-300 italic animate-pulse">Sondeando el éter...</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="w-full bg-[#0a0f18]/90 border-t border-cyan-900/80 p-3 flex flex-col gap-2 shrink-0">
                  <div className="flex justify-between items-center px-2">
                    <div className="flex bg-cyan-950 rounded-lg p-1 border border-cyan-800">
                      <button 
                        onClick={() => setInputMode('chat')}
                        className={`px-3 py-1 rounded text-sm font-bold transition-colors ${inputMode === 'chat' ? 'bg-cyan-700 text-white shadow-sm' : 'text-cyan-500 hover:text-cyan-300'}`}
                      >
                        💬 Conversar
                      </button>
                      <button 
                        onClick={() => setInputMode('code')}
                        className={`px-3 py-1 rounded text-sm font-bold transition-colors ${inputMode === 'code' ? 'bg-cyan-700 text-white shadow-sm' : 'text-cyan-500 hover:text-cyan-300'}`}
                      >
                        💻 Codear
                      </button>
                    </div>
                    {activeMission.completed && (
                      <span className="text-xs text-primary-glow font-bold uppercase">Misión Completada</span>
                    )}
                  </div>
                  
                  <div className="flex items-end gap-3">
                    <textarea
                      value={sqlInput}
                      onChange={(e) => setSqlInput(e.target.value)}
                      placeholder={inputMode === 'chat' ? "Escribe tu consulta Socrática... (Enter para nueva línea)" : "Escribe tu sentencia SQL o código..."}
                      disabled={isGenerating || activeMission.completed}
                      className={`flex-1 bg-[#1e1e1e] rounded-xl p-3 text-[#d4d4d4] border border-[#333] focus:border-primary-glow focus:ring-1 focus:ring-primary-glow outline-none resize-none disabled:opacity-50 transition-all ${
                        inputMode === 'code' ? 'font-mono min-h-[120px]' : 'font-sans min-h-[50px] max-h-24'
                      }`}
                    />
                    <button
                      onClick={() => handleSubmitClick()}
                      disabled={!sqlInput.trim() || isGenerating || activeMission.completed}
                      className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white flex items-center justify-center font-bold text-xl shadow-[0_0_15px_rgba(8,145,178,0.4)] hover:shadow-[0_0_25px_rgba(8,145,178,0.6)] hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all flex-shrink-0"
                    >
                      ✨
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
