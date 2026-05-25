// @use(kind, props)
// @kind(store)
// @props({})
import React, { createContext, useContext, useState, useEffect } from 'react';
import { readTextFile, writeTextFile, remove, readDir, exists, mkdir } from '@tauri-apps/plugin-fs';

export interface VaultDocument {
  id: string;
  name: string;
  size: number;
  type: string;
  content: string; // The text content or base64
  uploadDate: string;
  isCore?: boolean; // Core documents cannot be deleted
  tags?: string[]; // Tags to easily filter subjects for AI review
}

interface VaultContextType {
  documents: VaultDocument[];
  addDocument: (doc: Omit<VaultDocument, 'id' | 'uploadDate'>) => Promise<void>;
  removeDocument: (id: string) => Promise<void>;
  vaultPath: string | null;
  setVaultPath: (path: string) => void;
  isLoading: boolean;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export const VaultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vaultPath, setVaultPathState] = useState<string | null>(() => localStorage.getItem('opl_vault_path'));
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const setVaultPath = (path: string) => {
    localStorage.setItem('opl_vault_path', path);
    setVaultPathState(path);
  };

  useEffect(() => {
    const loadVault = async () => {
      setIsLoading(true);
      if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
        try {
          // Tauri File System Logic
          if (!(await exists(vaultPath))) {
            await mkdir(vaultPath, { recursive: true });
          }
          
          const entries = await readDir(vaultPath);
          const loadedDocs: VaultDocument[] = [];
          
          for (const entry of entries) {
            if (entry.isFile && entry.name.endsWith('.json')) {
              try {
                const content = await readTextFile(`${vaultPath}/${entry.name}`);
                const doc = JSON.parse(content) as VaultDocument;
                loadedDocs.push(doc);
              } catch (e) {
                console.error(`Failed to parse doc ${entry.name}`, e);
              }
            }
          }
          setDocuments(loadedDocs);
        } catch (error) {
          console.error('Failed to read native vault:', error);
        }
      } else {
        // Fallback Web Logic
        const saved = localStorage.getItem('opl_vault');
        setDocuments(saved ? JSON.parse(saved) : []);
      }
      setIsLoading(false);
    };

    loadVault();
  }, [vaultPath]);

  // Sync to localStorage only if we are in Web fallback
  useEffect(() => {
    if (!(typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__)) {
      localStorage.setItem('opl_vault', JSON.stringify(documents));
    }
  }, [documents]);

  const addDocument = async (doc: Omit<VaultDocument, 'id' | 'uploadDate'>) => {
    const newDoc: VaultDocument = {
      ...doc,
      id: crypto.randomUUID(),
      uploadDate: new Date().toISOString()
    };
    
    setDocuments(prev => [...prev, newDoc]);
    
    // Save to native FS if Tauri
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
      try {
        await writeTextFile(`${vaultPath}/${newDoc.id}.json`, JSON.stringify(newDoc, null, 2));
      } catch (error) {
        console.error('Failed to write doc to native FS:', error);
      }
    }
  };

  const removeDocument = async (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id || d.isCore));
    
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
      try {
        if (await exists(`${vaultPath}/${id}.json`)) {
          await remove(`${vaultPath}/${id}.json`);
        }
      } catch (error) {
        console.error('Failed to remove doc from native FS:', error);
      }
    }
  };

  return (
    <VaultContext.Provider value={{ documents, addDocument, removeDocument, vaultPath, setVaultPath, isLoading }}>
      {children}
    </VaultContext.Provider>
  );
};

export const useVault = () => {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
};
