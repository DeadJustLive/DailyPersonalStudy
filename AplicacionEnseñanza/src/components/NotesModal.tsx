import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useVault } from '../context/VaultContext';

interface NotesModalProps {
  onClose: () => void;
  defaultSubject?: string;
}

export const NotesModal: React.FC<NotesModalProps> = ({ onClose, defaultSubject }) => {
  const { addDocument } = useVault();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState(defaultSubject || '');

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) return;
    
    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    await addDocument({
      name: title,
      type: 'markdown',
      size: content.length,
      content,
      tags
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="w-full max-w-2xl bg-brand-bg/95 border border-brand-border rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        <div className="flex items-center justify-between p-4 border-b border-brand-border bg-brand-surface">
          <h2 className="text-xl font-bold text-text-light flex items-center gap-2">
            <span>📝</span> Forjar Nuevo Apunte
          </h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-text-main hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-text-main">Título del Pergamino</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Funciones en Rust"
              className="px-4 py-2 bg-brand-surface border border-brand-border rounded-lg text-text-light focus:outline-none focus:border-primary-glow"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-text-main">Etiquetas (separadas por comas)</label>
            <input 
              type="text" 
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="rust, funciones, basico"
              className="px-4 py-2 bg-brand-surface border border-brand-border rounded-lg text-text-light focus:outline-none focus:border-primary-glow"
            />
          </div>

          <div className="flex flex-col gap-1 flex-1">
            <label className="text-sm font-medium text-text-main">Contenido Mágico</label>
            <textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escribe tus notas, descubrimientos o fragmentos de código aquí..."
              className="flex-1 min-h-[200px] p-4 bg-brand-surface border border-brand-border rounded-lg text-text-light focus:outline-none focus:border-primary-glow resize-y font-mono text-sm"
            />
          </div>
        </div>

        <div className="p-4 border-t border-brand-border bg-brand-surface/50 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 rounded-lg font-medium text-text-main hover:bg-white/5 transition-colors"
          >
            Descartar
          </button>
          <button 
            onClick={handleSave}
            disabled={!title.trim() || !content.trim()}
            className="px-6 py-2 bg-primary-glow/20 text-primary-glow border border-primary-glow rounded-lg font-medium hover:bg-primary-glow hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sellar Apunte
          </button>
        </div>
      </motion.div>
    </div>
  );
};
