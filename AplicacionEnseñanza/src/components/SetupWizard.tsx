import React, { useState, useEffect } from 'react';
import { open } from '@tauri-apps/plugin-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameState } from '../context/GameStateContext';
import { useSettings } from '../context/SettingsContext';
import { Capacitor } from '@capacitor/core';

interface SetupWizardProps {
  onComplete: (path: string) => void;
}

export const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete }) => {
  const { gameState, setGameState } = useGameState();
  const { addAIModel } = useSettings();
  const [step, setStep] = useState(1);

  // Form State
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [mobileFolderName, setMobileFolderName] = useState<string>('EstudioOPL');
  const [username, setUsername] = useState(gameState.player.username || '');
  const [age, setAge] = useState(gameState.player.age || 20);
  const [studyLevel, setStudyLevel] = useState(gameState.player.studyLevel || 'Universitario');
  const [country, setCountry] = useState(gameState.player.country || '');
  const [dailyGoal, setDailyGoal] = useState<number>(gameState.player.dailyStudyGoalMins || 20);
  const [reminder, setReminder] = useState<'morning' | 'midday' | 'evening'>(gameState.player.studyReminderTime || 'evening');
  const [aiProvider, setAiProvider] = useState<string>('Gemini');
  const [aiApiKey, setAiApiKey] = useState<string>('');
  const [aiModelName, setAiModelName] = useState<string>('');
  const [fetchedModels, setFetchedModels] = useState<{id: string, name: string}[]>([]);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [isStudyLevelDropdownOpen, setIsStudyLevelDropdownOpen] = useState(false);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      setSelectedPath(`documents://${mobileFolderName}`);
    }
  }, [mobileFolderName]);

  const handleSelectFolder = async () => {
    try {
      if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
        const path = await open({
          directory: true,
          multiple: false,
          title: 'Selecciona la carpeta para tu Bóveda de Conocimiento'
        });
        if (path && typeof path === 'string') {
          setSelectedPath(path);
        }
      } else {
        setSelectedPath('/mock/vault/path');
      }
    } catch (err) {
      console.error('Error selecting folder:', err);
    }
  };

  const handleFinish = async () => {
    if (selectedPath) {
      // Pedir permisos de notificaciones
      if ('Notification' in window) {
        if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
          await Notification.requestPermission();
        }
      }

      setGameState(prev => ({
        ...prev,
        player: {
          ...prev.player,
          username,
          age,
          studyLevel,
          country,
          dailyStudyGoalMins: dailyGoal,
          studyReminderTime: reminder
        }
      }));

      if (aiApiKey.trim() && aiModelName.trim()) {
        addAIModel({
          name: aiModelName.trim(),
          provider: aiProvider,
          apiKey: aiApiKey.trim(),
          isDefault: true
        });
      }

      onComplete(selectedPath);
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4 overflow-hidden relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-[50vw] h-[50vw] bg-primary-glow/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 -right-1/4 w-[50vw] h-[50vw] bg-accent-blue/5 rounded-full blur-[100px]" />
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -20 }}
            className="text-center max-w-lg z-10"
          >
            <div className="text-6xl mb-6">🔮</div>
            <h1 className="text-4xl font-bold text-primary-glow mb-4 tracking-wider">Santuario del Conocimiento</h1>
            <p className="text-text-main text-lg mb-8 leading-relaxed">
              Saludos, buscador. Estás a punto de forjar una bóveda de aprendizaje acelerado por Inteligencia Artificial.
            </p>
            <button onClick={nextStep} className="px-8 py-3 bg-primary-glow text-brand-bg font-bold rounded-lg hover:opacity-90 transition-opacity">
              Comenzar Iniciación
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="max-w-md w-full bg-black/40 p-8 rounded-2xl border border-white/10 backdrop-blur-xl z-10"
          >
            <h2 className="text-2xl font-bold text-primary-glow mb-2">1. La Bóveda</h2>
            
            {Capacitor.isNativePlatform() ? (
              <>
                <p className="text-text-main mb-6 text-sm">
                  Escoge el nombre de la carpeta que se creará en tus **Documentos** para guardar tu progreso y sincronizar la biblioteca OPL.
                </p>
                <input 
                  type="text" 
                  value={mobileFolderName} 
                  onChange={e => setMobileFolderName(e.target.value)} 
                  className="w-full bg-black/50 border border-white/10 rounded px-3 py-3 text-white outline-none focus:border-primary-glow mb-6 font-mono text-center text-lg" 
                />
              </>
            ) : (
              <>
                <p className="text-text-main mb-6 text-sm">
                  Asigna una carpeta local. El Oráculo residirá aquí y analizará tus documentos.
                </p>
                <button onClick={handleSelectFolder} className="w-full py-3 px-4 bg-white/5 border border-primary-dim text-primary-glow rounded-xl hover:bg-primary-glow/10 transition-colors mb-4">
                  {selectedPath ? 'Cambiar Carpeta' : 'Seleccionar Carpeta...'}
                </button>
                {selectedPath && <div className="p-3 bg-black/30 rounded-lg border border-[#333] font-mono text-sm text-text-light truncate mb-6">{selectedPath}</div>}
              </>
            )}
            
            <div className="flex justify-between">
              <button onClick={prevStep} className="px-6 py-2 text-primary-dim hover:text-white transition-colors">Volver</button>
              <button onClick={nextStep} disabled={!selectedPath} className={`px-6 py-2 rounded font-bold ${selectedPath ? 'bg-primary-glow text-black' : 'bg-white/10 text-white/30 cursor-not-allowed'}`}>Siguiente</button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="max-w-md w-full bg-black/40 p-8 rounded-2xl border border-white/10 backdrop-blur-xl z-10"
          >
            <h2 className="text-2xl font-bold text-primary-glow mb-2">2. Tu Perfil</h2>
            <p className="text-text-main mb-6 text-sm">Para que el Oráculo se adapte a tu nivel cognitivo.</p>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs text-primary-dim mb-1">APODO</label>
                <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-primary-glow" />
              </div>
              <div className="flex gap-4">
                <div className="w-1/3">
                  <label className="block text-xs text-primary-dim mb-1">EDAD</label>
                  <input type="number" value={age} onChange={e => setAge(Number(e.target.value))} className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-primary-glow" />
                </div>
                <div className="w-2/3">
                  <label className="block text-xs text-primary-dim mb-1">PAÍS</label>
                  <input type="text" value={country} onChange={e => setCountry(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-primary-glow" />
                </div>
              </div>
              <div className="relative w-full z-40">
                <label className="block text-xs text-primary-dim mb-1">NIVEL DE ESTUDIOS</label>
                <div 
                  onClick={() => setIsStudyLevelDropdownOpen(!isStudyLevelDropdownOpen)}
                  className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-primary-glow cursor-pointer flex justify-between items-center"
                >
                  <span>
                    {studyLevel === 'Principiante' ? 'Principiante / Escolar' :
                     studyLevel === 'Intermedio' ? 'Intermedio / Secundario' :
                     studyLevel === 'Universitario' ? 'Universitario / Superior' :
                     studyLevel === 'Autodidacta' ? 'Autodidacta' :
                     studyLevel === 'Avanzado' ? 'Profesional Avanzado' : studyLevel}
                  </span>
                  <span className="text-primary-glow text-xs">▼</span>
                </div>
                {isStudyLevelDropdownOpen && (
                  <div className="absolute w-full mt-1 bg-[#1a1b26] border border-white/10 rounded-lg shadow-xl overflow-hidden z-[50]">
                    {[
                      { id: 'Principiante', label: 'Principiante / Escolar' },
                      { id: 'Intermedio', label: 'Intermedio / Secundario' },
                      { id: 'Universitario', label: 'Universitario / Superior' },
                      { id: 'Autodidacta', label: 'Autodidacta' },
                      { id: 'Avanzado', label: 'Profesional Avanzado' }
                    ].map(opt => (
                      <div 
                        key={opt.id}
                        onClick={() => {
                          setStudyLevel(opt.id);
                          setIsStudyLevelDropdownOpen(false);
                        }}
                        className="p-3 hover:bg-white/10 cursor-pointer text-text-light border-b border-white/5 last:border-0"
                      >
                        {opt.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs text-primary-dim mb-1">IDIOMA</label>
                <input type="text" value="Español (Bloqueado)" disabled className="w-full bg-black/20 border border-white/5 rounded px-3 py-2 text-white/50 cursor-not-allowed" />
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={prevStep} className="px-6 py-2 text-primary-dim hover:text-white transition-colors">Volver</button>
              <button onClick={nextStep} disabled={!username} className={`px-6 py-2 rounded font-bold ${username ? 'bg-primary-glow text-black' : 'bg-white/10 text-white/30 cursor-not-allowed'}`}>Siguiente</button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="max-w-md w-full bg-black/40 p-8 rounded-2xl border border-white/10 backdrop-blur-xl z-10"
          >
            <h2 className="text-2xl font-bold text-primary-glow mb-2">3. Metas de Estudio</h2>
            <p className="text-text-main mb-6 text-sm">¿Cuánto tiempo planeas dedicarle a forjar tu mente cada día?</p>
            
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[10, 15, 20, 25, 30, 45].map(min => (
                <button
                  key={min}
                  onClick={() => setDailyGoal(min)}
                  className={`py-3 rounded-lg border ${dailyGoal === min ? 'bg-primary-glow/20 border-primary-glow text-primary-glow font-bold' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                >
                  {min} min
                </button>
              ))}
            </div>

            <div className="flex justify-between mt-8">
              <button onClick={prevStep} className="px-6 py-2 text-primary-dim hover:text-white transition-colors">Volver</button>
              <button onClick={nextStep} className="px-6 py-2 rounded font-bold bg-primary-glow text-black">Siguiente</button>
            </div>
          </motion.div>
        )}

        {step === 5 && (
          <motion.div 
            key="step5"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="max-w-md w-full bg-black/40 p-8 rounded-2xl border border-white/10 backdrop-blur-xl z-10"
          >
            <h2 className="text-2xl font-bold text-primary-glow mb-2">4. El Llamado</h2>
            <p className="text-text-main mb-6 text-sm">¿En qué momento del día prefieres que el sistema despierte tu maná cognitivo?</p>
            
            <div className="space-y-3 mb-8">
              {[
                { id: 'morning', label: 'Al Alba (Mañana)', desc: 'Ideal para mentes frescas.' },
                { id: 'midday', label: 'Cenit (Mediodía)', desc: 'Para aprovechar la energía solar.' },
                { id: 'evening', label: 'Ocaso (Tarde / Noche)', desc: 'Reflexión y calma nocturna.' }
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setReminder(opt.id as any)}
                  className={`w-full text-left p-4 rounded-lg border ${reminder === opt.id ? 'bg-primary-glow/10 border-primary-glow' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                >
                  <div className={`font-bold ${reminder === opt.id ? 'text-primary-glow' : 'text-text-light'}`}>{opt.label}</div>
                  <div className="text-xs text-primary-dim mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>

            <p className="text-xs text-accent-blue/80 mb-6 text-center">
              * Se te solicitarán permisos de notificaciones para poder enviarte los llamados motivacionales.
            </p>

            <div className="flex justify-between">
              <button onClick={prevStep} className="px-6 py-2 text-primary-dim hover:text-white transition-colors">Volver</button>
              <button onClick={nextStep} className="px-6 py-2 rounded font-bold bg-primary-glow text-black">
                Siguiente
              </button>
            </div>
          </motion.div>
        )}

        {step === 6 && (
          <motion.div 
            key="step6"
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
            className="max-w-md w-full bg-black/40 p-8 rounded-2xl border border-white/10 backdrop-blur-xl z-10"
          >
            <h2 className="text-2xl font-bold text-primary-glow mb-2">5. Conexión Mental (API)</h2>
            <p className="text-text-main mb-4 text-sm">
              Conecta al Oráculo con una red neuronal. Puedes configurarlo después en Ajustes si prefieres omitirlo ahora.
            </p>
            
            <div className="space-y-3 mb-6">
              {/* Provider Selection */}
              <div>
                <label className="block text-xs text-primary-dim mb-1">PROVEEDOR</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Gemini', 'OpenRouter', 'Custom'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => { setAiProvider(p); setFetchedModels([]); setAiModelName(''); }}
                      className={`py-2 rounded-lg border text-sm ${aiProvider === p ? 'bg-primary-glow/20 border-primary-glow text-primary-glow font-bold' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* API Key */}
              <div>
                <label className="block text-xs text-primary-dim mb-1">API KEY</label>
                <div className="flex gap-2">
                  <input 
                    type="password" 
                    value={aiApiKey} 
                    onChange={e => setAiApiKey(e.target.value)} 
                    placeholder={aiProvider === 'Gemini' ? 'AIzaSy...' : 'sk-...'}
                    className="flex-1 bg-black/50 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-primary-glow font-mono text-sm" 
                  />
                  {aiProvider !== 'Custom' && (
                    <button
                      type="button"
                      disabled={!aiApiKey.trim() || isFetchingModels}
                      onClick={async () => {
                        setIsFetchingModels(true);
                        try {
                          const url = aiProvider === 'Gemini' 
                            ? 'https://generativelanguage.googleapis.com/v1beta/models'
                            : 'https://openrouter.ai/api/v1/models';
                          const res = await fetch(url, {
                            headers: aiProvider === 'Gemini' 
                              ? { 'x-goog-api-key': aiApiKey } 
                              : { 'Authorization': `Bearer ${aiApiKey}` }
                          });
                          const data = await res.json();
                          let models: {id: string, name: string}[] = [];
                          if (aiProvider === 'Gemini' && data.models) {
                            models = data.models.map((m: any) => ({ id: m.name.replace('models/', ''), name: m.displayName || m.name }));
                          } else if (data.data) {
                            models = data.data.map((m: any) => ({ id: m.id, name: m.name || m.id }));
                          }
                          setFetchedModels(models);
                          if (models.length > 0) setAiModelName(models[0].id);
                        } catch { /* ignore */ }
                        setIsFetchingModels(false);
                      }}
                      className="bg-primary-glow/20 text-primary-glow px-3 py-2 rounded text-xs hover:bg-primary-glow/30 disabled:opacity-40 whitespace-nowrap"
                    >
                      {isFetchingModels ? '...' : 'Obtener'}
                    </button>
                  )}
                </div>
              </div>

              {/* Model Selection */}
              {fetchedModels.length > 0 ? (
                <div>
                  <label className="block text-xs text-primary-dim mb-1">MODELO ({fetchedModels.length} disponibles)</label>
                  <select
                    value={aiModelName}
                    onChange={e => setAiModelName(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-primary-glow text-sm"
                  >
                    {fetchedModels.map(m => (
                      <option key={m.id} value={m.id}>{m.id}</option>
                    ))}
                  </select>
                </div>
              ) : aiProvider === 'Custom' ? (
                <div>
                  <label className="block text-xs text-primary-dim mb-1">ID DEL MODELO</label>
                  <input 
                    type="text" 
                    value={aiModelName} 
                    onChange={e => setAiModelName(e.target.value)} 
                    placeholder="ej. gpt-4, llama3"
                    className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-primary-glow text-sm" 
                  />
                </div>
              ) : null}

              {aiModelName && (
                <div className="p-3 bg-primary-glow/5 border border-primary-glow/20 rounded-lg">
                  <p className="text-xs text-primary-glow">✓ Modelo seleccionado: <span className="font-mono font-bold">{aiModelName}</span></p>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <button onClick={prevStep} className="px-6 py-2 text-primary-dim hover:text-white transition-colors">Volver</button>
              <button onClick={handleFinish} className="px-6 py-2 rounded font-bold bg-primary-glow text-black shadow-[0_0_15px_rgba(102,252,241,0.5)]">
                Finalizar Pacto
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
