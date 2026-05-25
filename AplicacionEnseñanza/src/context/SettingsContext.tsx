// @use(kind)
// @kind(store)
import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  apiKey: string;
  baseUrl?: string;
  isDefault: boolean;
}

interface SettingsContextType {
  isLeftyMode: boolean;
  toggleLeftyMode: () => void;
  aiModels: AIModel[];
  addAIModel: (model: Omit<AIModel, 'id'>) => void;
  removeAIModel: (id: string) => void;
  setDefaultAIModel: (id: string) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLeftyMode, setIsLeftyMode] = useState(() => {
    const saved = localStorage.getItem('opl_lefty_mode');
    return saved === 'true';
  });

  const [aiModels, setAiModels] = useState<AIModel[]>(() => {
    let initialModels: AIModel[] = [];
    const saved = localStorage.getItem('opl_ai_models');
    
    if (saved) {
      try {
        initialModels = JSON.parse(saved);
      } catch (e) {
        initialModels = [];
      }
    }
    
    if (initialModels.length === 0) {
      initialModels = [
        { id: 'ollama-local', name: 'llama3', provider: 'Ollama', apiKey: '', isDefault: !import.meta.env.VITE_OPENROUTER_API_KEY }
      ];
    }

    if (import.meta.env.VITE_OPENROUTER_API_KEY) {
      const existingIndex = initialModels.findIndex(m => m.id === 'openrouter-env');
      const targetModelName = import.meta.env.VITE_DEFAULT_MODEL || 'meta-llama/llama-3.3-70b-instruct:free';
      
      if (existingIndex >= 0) {
        // Actualizar el modelo existente por si el nombre anterior fue deprecado (ej. 404 error)
        initialModels[existingIndex] = {
          ...initialModels[existingIndex],
          name: targetModelName,
          apiKey: import.meta.env.VITE_OPENROUTER_API_KEY
        };
      } else {
        // Si no existe, inyectarlo
        initialModels.push({
          id: 'openrouter-env',
          name: targetModelName,
          provider: 'OpenRouter',
          apiKey: import.meta.env.VITE_OPENROUTER_API_KEY,
          isDefault: true
        });
        // Hacer que los demás no sean default
        initialModels = initialModels.map(m => ({ ...m, isDefault: m.id === 'openrouter-env' }));
      }
    }

    return initialModels;
  });

  useEffect(() => {
    localStorage.setItem('opl_lefty_mode', String(isLeftyMode));
  }, [isLeftyMode]);

  useEffect(() => {
    localStorage.setItem('opl_ai_models', JSON.stringify(aiModels));
  }, [aiModels]);

  const toggleLeftyMode = () => setIsLeftyMode(prev => !prev);

  const addAIModel = (model: Omit<AIModel, 'id'>) => {
    const newId = `ai-${Date.now()}`;
    setAiModels(prev => [...prev, { ...model, id: newId }]);
  };

  const removeAIModel = (id: string) => {
    setAiModels(prev => prev.filter(m => m.id !== id));
  };

  const setDefaultAIModel = (id: string) => {
    setAiModels(prev => prev.map(m => ({ ...m, isDefault: m.id === id })));
  };

  return (
    <SettingsContext.Provider value={{ 
      isLeftyMode, toggleLeftyMode,
      aiModels, addAIModel, removeAIModel, setDefaultAIModel
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
