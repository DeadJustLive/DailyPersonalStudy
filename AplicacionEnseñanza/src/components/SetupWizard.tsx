import React, { useState } from 'react';
import { open } from '@tauri-apps/plugin-dialog';

interface SetupWizardProps {
  onComplete: (path: string) => void;
}

export const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete }) => {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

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
        // Fallback for Web/Vite
        setSelectedPath('/mock/vault/path');
      }
    } catch (err) {
      console.error('Error selecting folder:', err);
    }
  };

  const handleConfirm = () => {
    if (selectedPath) {
      onComplete(selectedPath);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-brand-bg/50 p-8 rounded-2xl border border-brand-border backdrop-blur-xl">
        <h1 className="text-2xl font-bold text-primary-glow mb-4">Inicialización de Bóveda</h1>
        <p className="text-text-main mb-6 leading-relaxed">
          Para que la Inteligencia Artificial pueda leer tus documentos y apuntes, necesitamos asignar una carpeta local en tu dispositivo donde se guardará todo el conocimiento.
        </p>
        
        <div className="space-y-4 mb-8">
          <button 
            onClick={handleSelectFolder}
            className="w-full py-3 px-4 bg-white/5 border border-primary-dim text-primary-glow rounded-xl hover:bg-primary-glow/10 transition-colors"
          >
            {selectedPath ? 'Cambiar Carpeta' : 'Seleccionar Carpeta...'}
          </button>
          
          {selectedPath && (
            <div className="p-3 bg-black/30 rounded-lg border border-[#333] font-mono text-sm text-text-light truncate">
              {selectedPath}
            </div>
          )}
        </div>

        <button 
          onClick={handleConfirm}
          disabled={!selectedPath}
          className={`w-full py-3 rounded-xl font-bold uppercase tracking-wide transition-colors ${
            selectedPath 
              ? 'bg-primary-glow text-black hover:bg-primary-glow/80' 
              : 'bg-white/10 text-white/30 cursor-not-allowed'
          }`}
        >
          Confirmar y Continuar
        </button>
      </div>
    </div>
  );
};
