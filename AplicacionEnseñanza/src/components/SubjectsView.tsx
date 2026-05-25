// @use(kind, props)
// @kind(component)
// @props({})
import React, { useState } from 'react';
import { PlacementTest } from './PlacementTest';
import { GenerationLoading } from './GenerationLoading';
import { aiService } from '../services/aiService';
import { useVault } from '../context/VaultContext';
import type { Level } from '../data/gameState';
import { useGameState } from '../context/GameStateContext';

interface SubjectsViewProps {
  onSelectSubject?: (subjectId: string, newRoadmap?: Level[]) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({ onSelectSubject }) => {
  const { gameState, setGameState } = useGameState();
  
  const baseSubjects = [
    { id: 'sql', name: 'SQL & Bases de Datos', icon: '🗃️', progress: 65, status: gameState.roadmaps['sql'] ? 'active' as const : 'locked' as const },
    { id: 'rust', name: 'Rust & Systems', icon: '🦀', progress: 0, status: gameState.roadmaps['rust'] ? 'active' as const : 'locked' as const },
    { id: 'react', name: 'React & Frontend', icon: '⚛️', progress: 0, status: gameState.roadmaps['react'] ? 'active' as const : 'locked' as const },
  ];

  const customSubjectsList = (gameState.customSubjects || []).map(cs => ({
    id: cs.id,
    name: cs.name,
    icon: cs.icon,
    context: cs.context,
    isPrestige: cs.isPrestige || false,
    progress: 0,
    status: gameState.roadmaps[cs.id] ? 'active' as const : 'locked' as const
  }));

  const subjects = [...baseSubjects, ...customSubjectsList];

  const [diagnosticSubject, setDiagnosticSubject] = useState<{id: string, name: string, context?: string, isPrestige?: boolean} | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  // New Subject Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [validationStep, setValidationStep] = useState<'intent' | 'customize'>('intent');
  const [learningIntent, setLearningIntent] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [newSubName, setNewSubName] = useState('');
  const [newSubContext, setNewSubContext] = useState('');
  const [isAddPrestige, setIsAddPrestige] = useState(false);
  
  const { documents } = useVault();

  const handleValidateIntent = async () => {
    if (!learningIntent.trim()) return;
    setIsValidating(true);
    setValidationError('');
    
    const result = await aiService.validateSubjectFeasibility(learningIntent, documents);
    
    if (result.valid) {
      if (result.suggestedName) {
        setNewSubName(result.suggestedName);
      }
      setNewSubContext(learningIntent);
      setValidationStep('customize');
    } else {
      setValidationError(result.reason);
    }
    setIsValidating(false);
  };
  
  const handleAddSubject = () => {
    if (!newSubName.trim()) return;
    const newId = newSubName.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const newSub = {
      id: newId,
      name: newSubName.trim(),
      icon: isAddPrestige ? '🌟' : '📚',
      context: newSubContext.trim(),
      isPrestige: isAddPrestige
    };
    
    setGameState(prev => ({
      ...prev,
      customSubjects: [...(prev.customSubjects || []), newSub]
    }));
    
    setIsAddModalOpen(false);
    setNewSubName('');
    setNewSubContext('');
    setLearningIntent('');
    setValidationStep('intent');
    setValidationError('');
    setIsAddPrestige(false);
  };

  const standardSubjects = subjects.filter(s => !('isPrestige' in s) || !(s as any).isPrestige);
  const prestigeSubjects = subjects.filter(s => 'isPrestige' in s && (s as any).isPrestige);

  return (
    <div className="flex flex-col gap-8 p-6 md:p-8 max-w-3xl mx-auto">
      <div>
        <h2 className="text-gradient text-3xl mb-2">Materias</h2>
        <p className="text-text-main">
          Agrega materias y alimenta el conocimiento con tus propios libros y documentos.
        </p>
      </div>

      <div className="flex flex-col gap-10">
        
        {/* Sección: Fundamentos y Herramientas */}
        <div>
          <h3 className="text-xl font-bold text-text-light mb-4 flex items-center gap-2">
            📚 Sendero de Fundamentos
          </h3>
          <div className="flex flex-col gap-4">
            {standardSubjects.map(subject => (
              <div
                key={subject.id}
                className={`glass-panel p-6 border-l-4 transition-all duration-300 ${
                  subject.status === 'active'
                    ? 'border-l-primary-glow cursor-pointer hover:bg-white/5 hover:scale-[1.02]'
                    : 'border-l-white/10 opacity-60'
                }`}
                onClick={() => {
                  if (subject.status === 'active' && onSelectSubject) {
                    onSelectSubject(subject.id);
                  } else if (subject.status === 'locked') {
                    setDiagnosticSubject({ 
                      id: subject.id, 
                      name: subject.name, 
                      context: 'context' in subject ? (subject as any).context : undefined 
                    });
                  }
                }}
              >
                <div className="flex items-center gap-4 mb-3">
                  <span className="text-3xl">{subject.icon}</span>
                  <div className="flex-1">
                    <h3 className="text-text-light text-lg">{subject.name}</h3>
                    {subject.status === 'locked' && (
                      <p className="text-primary-glow text-sm">Haz clic para inicializar y generar currículo</p>
                    )}
                  </div>
                  {subject.status === 'active' && (
                    <span className="bg-primary-glow/15 text-primary-glow py-1 px-3 rounded-full text-sm font-semibold">
                      {subject.progress}%
                    </span>
                  )}
                </div>
                {subject.status === 'active' && (
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-dim to-primary-glow rounded-full transition-all duration-500"
                      style={{ width: `${subject.progress}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sección: Clases de Prestigio / Especializaciones */}
        <div>
          <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
            🌟 Clases de Prestigio (Especializaciones)
          </h3>
          <div className="flex flex-col gap-4">
            {prestigeSubjects.length === 0 ? (
              <div className="glass-panel p-6 border-2 border-dashed border-cyan-900/50 flex flex-col items-center text-center opacity-70">
                <span className="text-4xl mb-3">🔒</span>
                <h4 className="text-cyan-300 font-bold mb-1">El Oráculo Aún Observa</h4>
                <p className="text-text-main text-sm max-w-md">
                  Las Clases de Prestigio son Meta-Materias avanzadas. Se revelarán automáticamente cuando domines los fundamentos necesarios en tu Grimorio.
                </p>
              </div>
            ) : (
              prestigeSubjects.map(subject => (
                <div
                  key={subject.id}
                  className={`glass-panel p-6 border-l-4 border-r-4 transition-all duration-300 relative overflow-hidden ${
                    subject.status === 'active'
                      ? 'border-l-cyan-400 border-r-blue-500 cursor-pointer hover:scale-[1.02] shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                      : 'border-l-cyan-900 border-r-blue-900 opacity-80'
                  }`}
                  onClick={() => {
                    if (subject.status === 'active' && onSelectSubject) {
                      onSelectSubject(subject.id);
                    } else if (subject.status === 'locked') {
                      setDiagnosticSubject({ 
                        id: subject.id, 
                        name: subject.name, 
                        context: 'context' in subject ? (subject as any).context : undefined 
                      });
                    }
                  }}
                >
                  {subject.status === 'active' && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-cyan-400/20 to-transparent rounded-bl-full pointer-events-none"></div>
                  )}
                  <div className="flex items-center gap-4 mb-3 relative z-10">
                    <span className="text-4xl drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">{subject.icon}</span>
                    <div className="flex-1">
                      <h3 className="text-cyan-100 font-bold text-xl drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">{subject.name}</h3>
                      {subject.status === 'locked' && (
                        <p className="text-cyan-400 text-sm italic">Sinergia detectada. Haz clic para forjar la Meta-Materia.</p>
                      )}
                    </div>
                    {subject.status === 'active' && (
                      <span className="bg-cyan-900/50 border border-cyan-500 text-cyan-300 py-1 px-3 rounded-full text-sm font-bold shadow-[0_0_10px_rgba(34,211,238,0.3)]">
                        {subject.progress}%
                      </span>
                    )}
                  </div>
                  {subject.status === 'active' && (
                    <div className="w-full h-2 bg-cyan-950 rounded-full overflow-hidden relative z-10 border border-cyan-900">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-600 via-blue-500 to-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${subject.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <button
        onClick={() => setIsAddModalOpen(true)}
        className="glass-panel p-6 border-2 border-dashed border-primary-dim
          text-center text-text-main hover:border-primary-glow hover:text-primary-glow
          transition-all duration-300 cursor-pointer"
      >
        <span className="text-2xl block mb-2">➕</span>
        <span className="text-lg">Agregar Nueva Materia</span>
        <p className="text-sm mt-1 text-primary-dim">Define conceptos, lenguajes o áreas de aprendizaje</p>
      </button>

      {/* Modal para Agregar Materia */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-brand-bg border border-brand-border rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-brand-border flex justify-between items-center bg-white/5">
              <h3 className="text-xl font-bold text-primary-glow flex items-center gap-2">
                <span>📚</span> Nueva Materia
              </h3>
              <button 
                onClick={() => {
                  setIsAddModalOpen(false);
                  setValidationStep('intent');
                  setLearningIntent('');
                  setValidationError('');
                }}
                className="text-text-main hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            {validationStep === 'intent' ? (
              <div className="p-6 flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-semibold text-text-light mb-1">¿Qué deseas aprender?</label>
                  <textarea 
                    value={learningIntent}
                    onChange={e => setLearningIntent(e.target.value)}
                    placeholder="Ej. Quiero entender cómo funciona el Machine Learning desde cero, enfocado en redes neuronales..."
                    className="w-full bg-[#111827] border border-white/10 rounded-lg p-3 text-white focus:border-primary-glow outline-none transition-colors min-h-[100px] resize-none"
                    autoFocus
                  />
                  <p className="text-xs text-text-main mt-2 opacity-70">
                    El Oráculo evaluará si el tema es factible y si cuenta con conocimiento suficiente para guiarte.
                  </p>
                </div>
                
                {validationError && (
                  <div className="p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-sm text-red-200">
                    <span className="font-bold mr-2">Rechazado:</span>
                    {validationError}
                  </div>
                )}

                <div className="mt-2 flex justify-end">
                  <button 
                    onClick={handleValidateIntent}
                    disabled={!learningIntent.trim() || isValidating}
                    className="px-4 py-2 bg-primary-glow text-brand-bg rounded font-bold hover:bg-cyan-300 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {isValidating ? '🔮 Consultando al Oráculo...' : 'Consultar Viabilidad'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="p-6 flex flex-col gap-4">
                  <div className="p-3 bg-primary-glow/10 border border-primary-glow/30 rounded-lg text-sm text-cyan-200 mb-2">
                    <span className="font-bold mr-2">¡Aprobado!</span>
                    El Oráculo ha determinado que este sendero de conocimiento es viable.
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-light mb-1">Nombre o Concepto</label>
                    <input 
                      type="text"
                      value={newSubName}
                      onChange={e => setNewSubName(e.target.value)}
                      placeholder="Ej. Python, Patrones de Diseño..."
                      className="w-full bg-[#111827] border border-white/10 rounded-lg p-3 text-white focus:border-primary-glow outline-none transition-colors"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-light mb-1">Enfoque / Contexto (Opcional)</label>
                    <textarea 
                      value={newSubContext}
                      onChange={e => setNewSubContext(e.target.value)}
                      placeholder="Aprender desde cero, adaptar con micro-tasking y pasos atómicos..."
                      className="w-full bg-[#111827] border border-white/10 rounded-lg p-3 text-white focus:border-primary-glow outline-none transition-colors min-h-[100px] resize-none"
                    />
                    <p className="text-xs text-text-main mt-2 opacity-70">
                      Puedes modificar el enfoque sugerido por el Oráculo si lo deseas.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-cyan-900/20 border border-cyan-800/50 rounded-lg">
                    <input 
                      type="checkbox" 
                      id="prestigeToggle" 
                      checked={isAddPrestige} 
                      onChange={e => setIsAddPrestige(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <label htmlFor="prestigeToggle" className="text-sm text-cyan-200 cursor-pointer">
                      [Prueba] Forzar como Clase de Prestigio (Especialización)
                    </label>
                  </div>
                </div>
                <div className="p-4 border-t border-brand-border bg-white/5 flex justify-end gap-3">
                  <button 
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setValidationStep('intent');
                      setLearningIntent('');
                      setValidationError('');
                    }}
                    className="px-4 py-2 rounded font-semibold text-text-main hover:bg-white/10 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleAddSubject}
                    disabled={!newSubName.trim()}
                    className="px-4 py-2 bg-primary-glow text-brand-bg rounded font-bold hover:bg-cyan-300 transition-colors disabled:opacity-50"
                  >
                    Crear Materia
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {diagnosticSubject && (
        <PlacementTest
          subjectName={diagnosticSubject.name}
          isPrestige={diagnosticSubject.isPrestige}
          onCancel={() => setDiagnosticSubject(null)}
          onComplete={async (_level, diagnosticText) => {
            const subject = diagnosticSubject;
            setDiagnosticSubject(null);
            setIsGenerating(true);
            setGenerationProgress(0);

            // Simular un poco de progreso de carga de documentos RAG
            const interval = setInterval(() => {
              setGenerationProgress(p => p < 3 ? p + 1 : p);
            }, 2000);

            try {
              const curriculum = await aiService.generateCurriculum(subject.name, diagnosticText, subject.context, subject.isPrestige);
              
              clearInterval(interval);
              setGenerationProgress(curriculum.levels.length);
              
              // Map GeneratedCurriculum to Level[]
              const newRoadmap: Level[] = curriculum.levels.map(l => ({
                id: l.id,
                title: l.title,
                description: l.description,
                status: 'locked', // The logic in App can update this, or we just set first to active
                exercises: l.exercises.map(ex => ({
                  id: ex.id,
                  title: ex.title,
                  description: ex.description,
                  schema: '',
                  expectedOutput: '',
                  xpValue: ex.xpValue,
                  completed: false,
                  status: 'locked',
                  dependencies: ex.dependencies
                }))
              }));
              
              // Unlock first level and its first exercise
              if (newRoadmap.length > 0) {
                newRoadmap[0].status = 'active';
                if (newRoadmap[0].exercises.length > 0) {
                  newRoadmap[0].exercises[0].status = 'active';
                }
              }

              // Update local subject status (auto-derived from gameState.roadmaps)
              
              setTimeout(() => {
                setIsGenerating(false);
                if (onSelectSubject) {
                  onSelectSubject(subject.id, newRoadmap);
                }
              }, 2000);

            } catch (e) {
              clearInterval(interval);
              setIsGenerating(false);
              alert("Error generando currículo. Asegúrate de tener Ollama activo.");
            }
          }}
        />
      )}

      {isGenerating && (
        <GenerationLoading progress={generationProgress} total={5} />
      )}
    </div>
  );
};
