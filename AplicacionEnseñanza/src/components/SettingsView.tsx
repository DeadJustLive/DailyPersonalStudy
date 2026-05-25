// @use(kind, props)
// @kind(component)
// @props({})
import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useVault } from '../context/VaultContext';
import { useAILogger } from '../hooks/useAILogger';
import { fileParser } from '../services/fileParser';
import { aiService } from '../services/aiService';
import { useGameState } from '../context/GameStateContext';

const LOCAL_MODELS = [
  { id: 'mixtral', name: 'Mixtral 8x7B', category: 'Gama Alta (PC)', ram: '16GB+ RAM', desc: 'Máximo rendimiento analítico.' },
  { id: 'llama3:8b', name: 'Llama 3 (8B)', category: 'Gama Media (PC/Móvil)', ram: '8GB RAM', desc: 'Balance perfecto entre velocidad y razonamiento.' },
  { id: 'phi3:mini', name: 'Phi-3 Mini', category: 'Gama Media (PC/Móvil)', ram: '4GB+ RAM', desc: 'Pequeño, rápido y muy capaz.' },
  { id: 'gemma:2b', name: 'Gemma 2B', category: 'Gama Baja (Móvil)', ram: '< 4GB RAM', desc: 'Optimizado para dispositivos con pocos recursos.' },
];

export const SettingsView: React.FC = () => {
  const { isLeftyMode, toggleLeftyMode, aiModels, addAIModel, removeAIModel, setDefaultAIModel } = useSettings();
  const { documents, addDocument, removeDocument, updateDocument } = useVault();
  const { gameState, setGameState } = useGameState();
  const { logEvent } = useAILogger();
  const [newModel, setNewModel] = useState({ name: '', provider: 'Ollama', apiKey: '', baseUrl: '' });
  const [downloadProgress, setDownloadProgress] = useState<{ active: boolean, progress: number, modelId: string | null }>({ active: false, progress: 0, modelId: null });
  const [showAddForm, setShowAddForm] = useState(false);
  const [fetchedModels, setFetchedModels] = useState<{id: string, name: string}[]>([]);
  const [modelSearchTerm, setModelSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isProviderDropdownOpen, setIsProviderDropdownOpen] = useState(false);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Grimorios State
  const [showGrimorioForm, setShowGrimorioForm] = useState(false);
  const [newGrimorioName, setNewGrimorioName] = useState("");
  const [newGrimorioMainSubject, setNewGrimorioMainSubject] = useState("");
  const [isGrimorioDropdownOpen, setIsGrimorioDropdownOpen] = useState(false);
  const [newGrimorioSupport, setNewGrimorioSupport] = useState<string[]>([]);
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleCreateGrimorio = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGrimorioName && newGrimorioMainSubject) {
      const newId = `grimorio-${Date.now()}`;
      setGameState(prev => ({
        ...prev,
        grimorios: [
          ...(prev.grimorios || []),
          {
            id: newId,
            name: newGrimorioName,
            icon: '📚',
            mainSubjectId: newGrimorioMainSubject,
            supportSubjectIds: newGrimorioSupport
          }
        ]
      }));
      setShowGrimorioForm(false);
      setNewGrimorioName("");
      setNewGrimorioMainSubject("");
      setNewGrimorioSupport([]);
      logEvent('GRIMORIO_CREATE', `Nuevo grimorio creado: ${newGrimorioName}`);
    }
  };

  const handleRemoveGrimorio = (id: string) => {
    setGameState(prev => ({
      ...prev,
      grimorios: (prev.grimorios || []).filter(g => g.id !== id),
      activeGrimorioId: prev.activeGrimorioId === id ? undefined : prev.activeGrimorioId
    }));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newModel.name && newModel.provider) {
      addAIModel({ ...newModel, isDefault: aiModels.length === 0 });
      setNewModel({ name: '', provider: 'Ollama', apiKey: '', baseUrl: '' });
      setFetchedModels([]);
      setShowAddForm(false);
    }
  };

  const handleDownloadLocal = (modelId: string) => {
    setDownloadProgress({ active: true, progress: 0, modelId });
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 25;
      if (p >= 100) {
        clearInterval(interval);
        setDownloadProgress({ active: false, progress: 100, modelId: null });
        
        // Add to models list

        addAIModel({ name: modelId, provider: 'Ollama', apiKey: '', isDefault: true }); // By default, set the downloaded one as active
        setNewModel({ name: '', provider: 'Ollama', apiKey: '', baseUrl: '' });
        setShowAddForm(false);
      } else {
        setDownloadProgress(prev => ({ ...prev, progress: p }));
      }
    }, 400);
  };

  const handleFetchAPIModels = async () => {
    if (!newModel.apiKey) {
      alert("Necesitas ingresar una API Key válida primero.");
      return;
    }
    setIsFetchingModels(true);
    try {
      const url = newModel.provider === 'Gemini' 
        ? 'https://generativelanguage.googleapis.com/v1beta/models'
        : 'https://openrouter.ai/api/v1/models';

      const res = await fetch(url, {
        headers: {
          ...(newModel.provider === 'Gemini' 
            ? { 'x-goog-api-key': newModel.apiKey } 
            : { 'Authorization': `Bearer ${newModel.apiKey}` })
        }
      });
      const data = await res.json();
      
      let modelsList = [];
      if (newModel.provider === 'Gemini' && data.models) {
        modelsList = data.models.map((m: any) => ({ id: m.name.replace('models/', ''), name: m.displayName || m.name }));
      } else if (data.data && Array.isArray(data.data)) {
        modelsList = data.data.map((m: any) => ({ id: m.id, name: m.name }));
      }

      if (modelsList.length > 0) {
        setFetchedModels(modelsList);
        setNewModel(prev => ({ ...prev, name: modelsList[0].id }));
      } else {
        alert("No se encontraron modelos.");
      }
    } catch (e) {
      alert("Error conectando con la API.");
    }
    setIsFetchingModels(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = async (files: File[]) => {
    setIsProcessing(true);
    for (const file of files) {
      logEvent('VAULT_INGEST', `Recibiendo documento: ${file.name}`);
      
      try {
        // 1. Extraer el texto (PDF o TXT/MD)
        const textContent = await fileParser.extractText(file);
        
        // 2. Validar con el Oráculo Inquisidor (TICKET-12.4)
        logEvent('VAULT_VALIDATION_START', `Validando y extrayendo contexto de: ${file.name}...`);
        const validation = await aiService.validateKnowledgeDocument(textContent);
        
        if (!validation.valid) {
          logEvent('VAULT_VALIDATION_REJECTED', `Rechazado: ${file.name} - ${validation.reason}`);
          alert(`El documento "${file.name}" fue rechazado por el Oráculo.\nMotivo: ${validation.reason}`);
          continue; // Saltar al siguiente archivo
        }

        // 3. Generar embedding (TICKET-12.1)
        logEvent('VAULT_EMBEDDING_START', `Generando vectores matemáticos para: ${file.name}...`);
        const finalContent = validation.extractedContext || textContent;
        const embedding = await aiService.generateEmbedding(finalContent);

        // 4. Guardar el contexto limpio con su embedding
        addDocument({
          name: file.name,
          size: file.size,
          type: file.type || file.name.split('.').pop() || 'unknown',
          content: finalContent,
          embedding: embedding
        });
        
        logEvent('VAULT_VALIDATION_SUCCESS', `Documento ${file.name} integrado exitosamente en la bóveda.`);
      } catch (error: any) {
        logEvent('VAULT_VALIDATION_ERROR', `Fallo procesando documento ${file.name}: ${error.message}`);
        alert(`Fallo al procesar ${file.name}: ${error.message}`);
      }
    }
    setIsProcessing(false);
  };

  const handleExportVault = () => {
    const exportData = JSON.stringify(documents, null, 2);
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opl_vault_export_${new Date().getTime()}.json`; // Se exporta como JSON que incluye los .md en su interior (content)
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGenerateMissingEmbeddings = async () => {
    setIsProcessing(true);
    for (const doc of documents) {
      if (!doc.embedding || doc.embedding.length === 0) {
        try {
          logEvent('VAULT_EMBEDDING_START', `Generando vectores matemáticos faltantes para: ${doc.name}...`);
          const embedding = await aiService.generateEmbedding(doc.content);
          if (embedding && embedding.length > 0) {
            await updateDocument(doc.id, { embedding });
            logEvent('VAULT_VALIDATION_SUCCESS', `Vectores generados para ${doc.name}.`);
          }
        } catch (e) {
          console.error(`Error generando embedding para ${doc.name}:`, e);
        }
      }
    }
    setIsProcessing(false);
  };
  return (
    <div className="flex flex-col gap-8 p-6 md:p-8 max-w-3xl mx-auto">
      <div>
        <h2 className="text-gradient text-3xl mb-2">Configuración</h2>
        <p className="text-text-main">Configura tu IA local, importa documentos y gestiona el conocimiento OPL.</p>
      </div>

      {/* Interfaz de Usuario */}
      <div className="glass-panel p-6 border-l-4 border-l-primary-glow">
        <h3 className="text-text-light text-lg mb-4 flex items-center gap-2">
          <span>🎨</span> Interfaz de Usuario
        </h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
            <div>
              <span className="text-text-main block">Modo Zurdo</span>
              <span className="text-primary-dim text-xs">Mueve la barra de navegación al lado izquierdo de la pantalla.</span>
            </div>
            <button
              onClick={toggleLeftyMode}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isLeftyMode ? 'bg-primary-glow' : 'bg-gray-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isLeftyMode ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Local AI Config & Models CRUD */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-text-light text-lg flex items-center gap-2">
            <span>🤖</span> Modelos de IA
          </h3>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="text-sm bg-primary-glow/10 text-primary-glow px-3 py-1.5 rounded-lg hover:bg-primary-glow/20 transition-colors"
          >
            {showAddForm ? 'Cancelar' : '+ Añadir Modelo'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAdd} className="bg-white/5 p-4 rounded-xl mb-4 flex flex-col gap-3 border border-brand-border">
            
            {/* Custom Provider Select Dropdown */}
            <div className="relative w-full z-50">
              <div 
                onClick={() => setIsProviderDropdownOpen(!isProviderDropdownOpen)}
                className="bg-brand-bg border border-brand-border p-2 rounded text-text-light outline-none cursor-pointer flex justify-between items-center"
              >
                <span>
                  {newModel.provider === 'Ollama' ? 'Ollama (Local)' : 
                   newModel.provider === 'OpenRouter' ? 'OpenRouter / Compatible' : 
                   newModel.provider === 'Gemini' ? 'Google Gemini (REST)' : 
                   'Personalizado (OpenAI / OpenCode Zen)'}
                </span>
                <span className="text-primary-glow">▼</span>
              </div>
              {isProviderDropdownOpen && (
                <div className="absolute w-full mt-1 bg-[#1a1b26] border border-brand-border rounded-lg shadow-xl overflow-hidden z-[60]">
                  {[
                    { id: 'Ollama', label: 'Ollama (Local)' },
                    { id: 'OpenRouter', label: 'OpenRouter / Compatible' },
                    { id: 'Gemini', label: 'Google Gemini (REST)' },
                    { id: 'Custom', label: 'Personalizado (OpenAI / OpenCode Zen)' }
                  ].map(opt => (
                    <div 
                      key={opt.id}
                      onClick={() => {
                        setNewModel({...newModel, provider: opt.id, name: ''});
                        setFetchedModels([]);
                        setIsProviderDropdownOpen(false);
                      }}
                      className="p-3 hover:bg-white/10 cursor-pointer text-text-light border-b border-white/5 last:border-0"
                    >
                      {opt.label}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {newModel.provider === 'Custom' && (
              <>
                <div className="flex flex-col gap-2 w-full">
                  <input 
                    type="text" placeholder="Base URL (ej. https://api.opencode.com/v1)" required
                    className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light w-full"
                    value={newModel.baseUrl} onChange={e => setNewModel({...newModel, baseUrl: e.target.value})}
                  />
                  <input 
                    type="password" placeholder="API Key..." required
                    className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light w-full"
                    value={newModel.apiKey} onChange={e => setNewModel({...newModel, apiKey: e.target.value})}
                  />
                  <input 
                    type="text" placeholder="ID del Modelo (ej. gpt-4, llama3)" required
                    className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light w-full"
                    value={newModel.name} onChange={e => setNewModel({...newModel, name: e.target.value})}
                  />
                </div>
              </>
            )}

            {(newModel.provider === 'OpenRouter' || newModel.provider === 'Gemini') && (
              <>
                <div className="flex flex-col sm:flex-row gap-2 w-full relative z-40">
                  <input 
                    type="password" placeholder="Ingresa tu API Key..." required
                    className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light flex-1 w-full"
                    value={newModel.apiKey} onChange={e => setNewModel({...newModel, apiKey: e.target.value})}
                  />
                  <button type="button" onClick={handleFetchAPIModels} disabled={isFetchingModels || !newModel.apiKey} className="bg-primary-glow/20 text-primary-glow px-3 py-2 rounded text-sm hover:bg-primary-glow/30 disabled:opacity-50 whitespace-nowrap">
                    {isFetchingModels ? 'Cargando...' : 'Obtener Modelos'}
                  </button>
                </div>
                
                {fetchedModels.length > 0 ? (
                  <div className="relative w-full z-40">
                    <input 
                      type="text" 
                      placeholder="Buscar modelo..."
                      className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light w-full"
                      value={modelSearchTerm}
                      onChange={e => {
                        setModelSearchTerm(e.target.value);
                        setIsDropdownOpen(true);
                      }}
                      onFocus={() => setIsDropdownOpen(true)}
                    />
                    {isDropdownOpen && (
                      <div className="absolute z-50 w-full mt-1 bg-[#1a1b26] border border-brand-border rounded-lg shadow-xl max-h-60 overflow-y-auto">
                        {fetchedModels
                          .filter(m => m.id.toLowerCase().includes(modelSearchTerm.toLowerCase()) || m.name.toLowerCase().includes(modelSearchTerm.toLowerCase()))
                          .map(m => (
                          <div 
                            key={m.id} 
                            className="p-3 hover:bg-white/10 cursor-pointer text-sm text-text-light border-b border-white/5 last:border-0"
                            onClick={() => {
                              setNewModel({...newModel, name: m.id});
                              setModelSearchTerm(m.id);
                              setIsDropdownOpen(false);
                            }}
                          >
                            <div className="font-semibold">{m.id}</div>
                            <div className="text-primary-dim text-xs truncate">{m.name}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <input 
                    type="text" placeholder={newModel.provider === 'Gemini' ? "ID del Modelo (ej. gemini-2.5-flash)" : "ID del Modelo (ej. google/gemma-7b-it:free)"} required
                    className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light w-full"
                    value={newModel.name} onChange={e => setNewModel({...newModel, name: e.target.value})}
                  />
                )}
              </>
            )}

            {newModel.provider === 'Ollama' && (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-text-main mb-1">
                  Selecciona el modelo adecuado según la memoria RAM de tu dispositivo. Al descargar, asegúrate de tener <a href="https://ollama.com" target="_blank" className="text-primary-glow hover:underline">Ollama</a> corriendo localmente.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {LOCAL_MODELS.map(lm => (
                    <div key={lm.id} className="bg-brand-bg/60 border border-brand-border p-3 rounded-lg flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold text-text-light">{lm.name}</h4>
                          <span className="text-[10px] bg-primary-glow/20 text-primary-glow px-2 py-0.5 rounded-full uppercase font-semibold">
                            {lm.category}
                          </span>
                        </div>
                        <p className="text-xs text-primary-dim mb-2 font-mono">{lm.ram}</p>
                        <p className="text-xs text-text-main mb-4 leading-tight">{lm.desc}</p>
                      </div>
                      
                      {downloadProgress.active && downloadProgress.modelId === lm.id ? (
                        <div>
                          <div className="flex justify-between text-xs text-primary-glow mb-1 font-mono">
                            <span>Descargando ({lm.id})</span>
                            <span>{Math.round(downloadProgress.progress)}%</span>
                          </div>
                          <div className="w-full bg-brand-bg rounded-full h-1.5 overflow-hidden">
                            <div className="bg-primary-glow h-1.5 transition-all duration-300" style={{ width: `${downloadProgress.progress}%` }}></div>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={downloadProgress.active}
                          onClick={() => handleDownloadLocal(lm.id)}
                          className="w-full py-1.5 text-sm bg-white/5 hover:bg-primary-glow/20 hover:text-primary-glow border border-brand-border rounded text-text-light transition-colors disabled:opacity-50"
                        >
                          ⬇ Descargar y Usar
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-2 pt-3 border-t border-brand-border">
                  <label className="block text-xs font-semibold text-text-light mb-1">O escribe el nombre de un modelo personalizado:</label>
                  <input 
                    type="text" placeholder="ej. llama3:instruct"
                    className="bg-brand-bg/50 border border-brand-border p-2 rounded text-text-light w-full"
                    value={newModel.name} onChange={e => setNewModel({...newModel, name: e.target.value})}
                  />
                </div>
              </div>
            )}

            {newModel.provider !== 'Ollama' && (
              <button type="submit" className="bg-primary-glow text-brand-bg font-semibold py-2 rounded-lg mt-2">
                Guardar Configuración
              </button>
            )}
          </form>
        )}

        <div className="flex flex-col gap-3">
          {aiModels.length === 0 && <p className="text-text-main text-sm text-center py-4">No hay modelos configurados.</p>}
          {aiModels.map(model => (
            <div key={model.id} className={`flex items-center justify-between p-3 bg-white/5 rounded-lg border ${model.isDefault ? 'border-primary-glow' : 'border-transparent'}`}>
              <div>
                <span className="text-text-light block font-medium flex items-center gap-2">
                  {model.name} {model.isDefault && <span className="bg-primary-glow text-brand-bg text-[10px] px-2 py-0.5 rounded-full uppercase">Activo</span>}
                </span>
                <span className="text-primary-dim text-xs">{model.provider} {model.apiKey ? '• (API Key)' : ''} {model.baseUrl ? `• ${model.baseUrl}` : ''}</span>
              </div>
              <div className="flex gap-2">
                {!model.isDefault && (
                  <button onClick={() => setDefaultAIModel(model.id)} className="text-xs text-primary-glow hover:underline">Activar</button>
                )}
                <button onClick={() => removeAIModel(model.id)} className="text-xs text-accent-red hover:underline ml-2">Borrar</button>
              </div>
            </div>
          ))}
        </div>
        <p className="text-primary-dim text-sm mt-4 text-center">
          La IA local (Ollama) procesará los eventos registrados en el log.
        </p>
      </div>

      {/* Document Import & Vault CRUD */}
      <div className="glass-panel p-6">
        <h3 className="text-text-light text-lg mb-4 flex items-center gap-2">
          <span>📄</span> Bóveda de Conocimiento
        </h3>
        
        {isProcessing ? (
          <div className="border-2 border-dashed border-primary-glow bg-primary-glow/10 rounded-xl p-8 text-center animate-pulse">
            <span className="text-3xl block mb-3 animate-spin">⚙️</span>
            <p className="text-text-main mb-2 text-primary-glow font-bold">IA Analizando contexto...</p>
            <p className="text-primary-dim text-sm">Validando documentos e inyectando embeddings...</p>
          </div>
        ) : (
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer mb-6 ${
              isDragging 
                ? 'border-primary-glow bg-primary-glow/5' 
                : 'border-primary-dim hover:border-primary-glow'
            }`}
          >
            <span className="text-3xl block mb-3">📂</span>
            <p className="text-text-main mb-2">Arrastra PDFs, TXTs o Markdown aquí</p>
            <p className="text-primary-dim text-sm">
              O haz clic para explorar. Los documentos se procesarán con embeddings para búsqueda semántica.
            </p>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileInput} 
              className="hidden" 
              multiple 
              accept=".md,.txt,.pdf,.json"
            />
          </div>
        )}

        {/* Vault Document List (TICKET-4.3) */}
        {documents.length > 0 && (
          <div className="mt-6">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm text-primary-dim uppercase tracking-wider">Documentos Inyectados</h4>
              {documents.some(d => !d.embedding || d.embedding.length === 0) && (
                <button
                  onClick={handleGenerateMissingEmbeddings}
                  disabled={isProcessing}
                  className="text-xs bg-cyan-600/30 text-cyan-300 hover:bg-cyan-500/50 px-3 py-1 rounded transition-colors"
                >
                  Generar Índices Faltantes
                </button>
              )}
            </div>
            <div className="flex flex-col gap-2">
              {documents.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="text-xl opacity-80">📄</span>
                    <div className="overflow-hidden">
                      <p className="text-text-light text-sm font-medium truncate">{doc.name}</p>
                      <p className="text-primary-dim text-xs">{(doc.size / 1024).toFixed(1)} KB • {new Date(doc.uploadDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  {!doc.isCore && (
                    <button 
                      onClick={() => removeDocument(doc.id)}
                      className="text-xs text-accent-red hover:bg-accent-red/10 px-2 py-1 rounded transition-colors"
                    >
                      Eliminar
                    </button>
                  )}
                  {doc.isCore && (
                    <span className="text-xs text-primary-dim bg-white/5 px-2 py-1 rounded">Sistema</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* TICKET-12.2: Grimorios (Colecciones Temáticas) */}
      <div className="glass-panel p-6">
        <h3 className="text-text-light text-lg mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2"><span>📚</span> Grimorios</span>
          <button 
            onClick={() => setShowGrimorioForm(!showGrimorioForm)}
            className="text-sm bg-primary-glow/20 text-primary-glow px-3 py-1 rounded hover:bg-primary-glow/30 transition-colors"
          >
            {showGrimorioForm ? 'Cancelar' : '+ Nuevo Grimorio'}
          </button>
        </h3>
        <p className="text-sm text-primary-dim mb-4">
          Un Grimorio agrupa múltiples materias. El Oráculo utilizará el conocimiento cruzado para crear analogías y explicarte la materia principal usando conceptos de las materias de apoyo.
        </p>

        {showGrimorioForm && (
          <form onSubmit={handleCreateGrimorio} className="bg-black/30 p-4 rounded-lg mb-6 border border-white/5 space-y-4">
            <div>
              <label className="block text-xs text-primary-dim uppercase tracking-wider mb-1">Nombre del Grimorio</label>
              <input 
                type="text" 
                value={newGrimorioName} 
                onChange={e => setNewGrimorioName(e.target.value)}
                placeholder="Ej. Fullstack Mágico (Rust + SQL)"
                className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-text-main focus:border-primary-glow outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-primary-dim uppercase tracking-wider mb-1">Materia Principal (Foco)</label>
              <div className="relative w-full z-40">
                <div 
                  onClick={() => setIsGrimorioDropdownOpen(!isGrimorioDropdownOpen)}
                  className="w-full bg-black/50 border border-white/10 rounded px-3 py-2 text-text-main focus:border-primary-glow outline-none cursor-pointer flex justify-between items-center"
                >
                  <span className={newGrimorioMainSubject ? "text-text-main" : "text-text-main/50"}>
                    {newGrimorioMainSubject || "Selecciona una materia..."}
                  </span>
                  <span className="text-primary-glow text-xs">▼</span>
                </div>
                {isGrimorioDropdownOpen && (
                  <div className="absolute w-full mt-1 bg-[#1a1b26] border border-brand-border rounded-lg shadow-xl overflow-hidden z-[50]">
                    <div 
                      onClick={() => {
                        setNewGrimorioMainSubject("");
                        setIsGrimorioDropdownOpen(false);
                      }}
                      className="p-3 hover:bg-white/10 cursor-pointer text-text-light/50 border-b border-white/5"
                    >
                      Selecciona una materia...
                    </div>
                    {Object.keys(gameState.roadmaps).map(subjId => (
                      <div 
                        key={`main-${subjId}`}
                        onClick={() => {
                          setNewGrimorioMainSubject(subjId);
                          setIsGrimorioDropdownOpen(false);
                        }}
                        className="p-3 hover:bg-white/10 cursor-pointer text-text-light border-b border-white/5 last:border-0"
                      >
                        {subjId}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs text-primary-dim uppercase tracking-wider mb-1">Materias de Apoyo (Para Analogías)</label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {Object.keys(gameState.roadmaps).filter(s => s !== newGrimorioMainSubject).map(subjId => (
                  <label key={`support-${subjId}`} className="flex items-center gap-2 text-sm text-text-main cursor-pointer hover:text-primary-glow p-2 bg-white/5 rounded border border-white/5">
                    <input 
                      type="checkbox"
                      checked={newGrimorioSupport.includes(subjId)}
                      onChange={(e) => {
                        if (e.target.checked) setNewGrimorioSupport(prev => [...prev, subjId]);
                        else setNewGrimorioSupport(prev => prev.filter(id => id !== subjId));
                      }}
                      className="accent-primary-glow"
                    />
                    {subjId}
                  </label>
                ))}
              </div>
            </div>
            <button 
              type="submit" 
              className="w-full bg-primary-glow text-brand-bg py-2 rounded-lg font-bold hover:opacity-90 transition-opacity"
            >
              Forjar Grimorio
            </button>
          </form>
        )}

        <div className="flex flex-col gap-3">
          {(!gameState.grimorios || gameState.grimorios.length === 0) && (
            <p className="text-center text-primary-dim py-4 text-sm">No has forjado ningún Grimorio aún.</p>
          )}
          {gameState.grimorios?.map(grimorio => (
            <div key={grimorio.id} className="flex justify-between items-center p-4 bg-white/5 rounded-lg border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary-glow opacity-50" />
              <div>
                <h4 className="text-text-main font-bold flex items-center gap-2">
                  <span className="text-xl">{grimorio.icon}</span> {grimorio.name}
                </h4>
                <p className="text-xs text-primary-dim mt-1">
                  <span className="text-primary-glow">Foco:</span> {grimorio.mainSubjectId} <br/>
                  <span className="opacity-70">Apoyo:</span> {grimorio.supportSubjectIds.join(', ')}
                </p>
              </div>
              <button 
                onClick={() => handleRemoveGrimorio(grimorio.id)}
                className="text-xs text-accent-red hover:bg-accent-red/10 px-3 py-1.5 rounded transition-colors border border-accent-red/30"
              >
                Destruir
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* OPL Sync & Export */}
      <div className="glass-panel p-6">
        <h3 className="text-text-light text-lg mb-4 flex items-center gap-2">
          <span>🔄</span> Sincronización y Exportación
        </h3>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
            <span className="text-text-main">Knowledge repo</span>
            <span className="text-primary-glow font-bold text-sm">{documents.length} archivos</span>
          </div>
          <button
            onClick={handleExportVault}
            className="mt-2 bg-primary-glow text-brand-bg py-2 px-4 rounded-lg
              hover:opacity-90 transition-opacity cursor-pointer font-bold shadow-[0_0_15px_rgba(102,252,241,0.3)]"
          >
            📥 Exportar Bóveda Local (.json)
          </button>
          <p className="text-xs text-primary-dim text-center">Incluye los archivos de contexto y resúmenes generados por IA.</p>
        </div>
      </div>
    </div>
  );
};
