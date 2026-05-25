// @use(kind, props)
// @kind(store)
// @props({})
import React, { createContext, useContext, useState, useEffect } from 'react';
import { readTextFile, writeTextFile, remove, readDir, exists, mkdir } from '@tauri-apps/plugin-fs';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { USER_MANUAL_CONTENT } from '../data/userManual';
import initialVault from '../data/initialVault.json';

export interface VaultDocument {
  id: string;
  name: string;
  size: number;
  type: string;
  content: string; // The text content or base64
  uploadDate: string;
  isCore?: boolean; // Core documents cannot be deleted
  tags?: string[]; // Tags to easily filter subjects for AI review
  embedding?: number[]; // Representación vectorial matemática del contexto
}

interface VaultContextType {
  documents: VaultDocument[];
  addDocument: (doc: Omit<VaultDocument, 'id' | 'uploadDate'>) => Promise<void>;
  removeDocument: (id: string) => Promise<void>;
  updateDocument: (id: string, updates: Partial<VaultDocument>) => Promise<void>;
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

  const getMobileDir = () => {
    if (vaultPath && vaultPath.startsWith('documents://')) {
      return vaultPath.replace('documents://', '');
    }
    return 'EstudioOPL'; // fallback
  };

  useEffect(() => {
    const loadVault = async () => {
      setIsLoading(true);
      let loadedDocs: VaultDocument[] = [];
      if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
        try {
          // Tauri File System Logic
          if (!(await exists(vaultPath))) {
            await mkdir(vaultPath, { recursive: true });
          }
          
          const entries = await readDir(vaultPath);
          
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
        } catch (error) {
          console.error('Failed to read native vault:', error);
        }
      } else if (Capacitor.isNativePlatform() && vaultPath) {
        try {
          const mobileDir = getMobileDir();
          // Initialize vault directory if it doesn't exist
          try {
            await Filesystem.readdir({ path: mobileDir, directory: Directory.Documents });
          } catch {
            await Filesystem.mkdir({ path: mobileDir, directory: Directory.Documents, recursive: true });
          }
          
          const dir = await Filesystem.readdir({ path: mobileDir, directory: Directory.Documents });
          for (const file of dir.files) {
            if (file.name.endsWith('.json')) {
              try {
                const content = await Filesystem.readFile({
                  path: `${mobileDir}/${file.name}`,
                  directory: Directory.Documents,
                  encoding: Encoding.UTF8
                });
                const doc = JSON.parse(content.data as string) as VaultDocument;
                loadedDocs.push(doc);
              } catch (e) {
                console.error(`Failed to parse doc ${file.name}`, e);
              }
            }
          }

          // TICKET-12.6: Inyectar bóveda inicial de OPL si está vacía
          if (loadedDocs.length === 0 && initialVault && initialVault.length > 0) {
            for (const doc of initialVault) {
              const vaultDoc: VaultDocument = {
                id: doc.id,
                name: doc.title,
                size: doc.content.length,
                type: 'md',
                content: doc.content,
                uploadDate: doc.createdAt,
                tags: doc.tags,
                embedding: []
              };
              loadedDocs.push(vaultDoc);
              await Filesystem.writeFile({
                path: `${mobileDir}/${vaultDoc.id}.json`,
                data: JSON.stringify(vaultDoc, null, 2),
                directory: Directory.Documents,
                encoding: Encoding.UTF8
              }).catch(console.error);
            }
          }

        } catch (error) {
          console.error('Failed to read Capacitor vault:', error);
        }
      } else {
        // Fallback Web Logic
        const saved = localStorage.getItem('opl_vault');
        loadedDocs = saved ? JSON.parse(saved) : [];
        if (loadedDocs.length === 0 && initialVault && initialVault.length > 0) {
          loadedDocs = initialVault.map(doc => ({
            id: doc.id,
            name: doc.title,
            size: doc.content.length,
            type: 'md',
            content: doc.content,
            uploadDate: doc.createdAt,
            tags: doc.tags,
            embedding: []
          }));
        }
      }

      // TICKET-12.5: Inyectar manual core si no existe
      if (!loadedDocs.some(d => d.id === 'core-manual')) {
        const coreManual: VaultDocument = {
          id: 'core-manual',
          name: 'Manual del Hechicero',
          size: USER_MANUAL_CONTENT.length,
          type: 'core',
          content: USER_MANUAL_CONTENT,
          uploadDate: new Date().toISOString(),
          isCore: true,
          tags: ['manual', 'ayuda', 'tutorial'],
          embedding: [] // Empieza sin embedding, se generará desde Ajustes
        };
        loadedDocs.push(coreManual);
        
        // Guardar persistente si estamos en Tauri
        if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
          writeTextFile(`${vaultPath}/core-manual.json`, JSON.stringify(coreManual, null, 2)).catch(console.error);
        } else if (Capacitor.isNativePlatform() && vaultPath) {
          Filesystem.writeFile({
            path: `${getMobileDir()}/core-manual.json`,
            data: JSON.stringify(coreManual, null, 2),
            directory: Directory.Documents,
            encoding: Encoding.UTF8
          }).catch(console.error);
        }
      }

      setDocuments(loadedDocs);
      setIsLoading(false);
    };

    loadVault();
  }, [vaultPath]);

  // Sync to localStorage only if we are in Web fallback
  useEffect(() => {
    if (!(typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) && !Capacitor.isNativePlatform()) {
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
    } else if (Capacitor.isNativePlatform() && vaultPath) {
      try {
        await Filesystem.writeFile({
          path: `${getMobileDir()}/${newDoc.id}.json`,
          data: JSON.stringify(newDoc, null, 2),
          directory: Directory.Documents,
          encoding: Encoding.UTF8
        });
      } catch (error) {
        console.error('Failed to write doc to Capacitor FS:', error);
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
    } else if (Capacitor.isNativePlatform() && vaultPath) {
      try {
        await Filesystem.deleteFile({
          path: `${getMobileDir()}/${id}.json`,
          directory: Directory.Documents
        });
      } catch (error) {
        // Ignorar si el archivo no existe
      }
    }
  };

  const updateDocument = async (id: string, updates: Partial<VaultDocument>) => {
    let updatedDoc: VaultDocument | null = null;
    
    setDocuments(prev => prev.map(d => {
      if (d.id === id) {
        updatedDoc = { ...d, ...updates };
        return updatedDoc;
      }
      return d;
    }));

    if (updatedDoc && typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__ && vaultPath) {
      try {
        await writeTextFile(`${vaultPath}/${id}.json`, JSON.stringify(updatedDoc, null, 2));
      } catch (error) {
        console.error('Failed to update native FS:', error);
      }
    } else if (updatedDoc && Capacitor.isNativePlatform() && vaultPath) {
      try {
        await Filesystem.writeFile({
          path: `${getMobileDir()}/${id}.json`,
          data: JSON.stringify(updatedDoc, null, 2),
          directory: Directory.Documents,
          encoding: Encoding.UTF8
        });
      } catch (error) {
        console.error('Failed to update Capacitor FS:', error);
      }
    }
  };

  return (
    <VaultContext.Provider value={{ documents, addDocument, removeDocument, updateDocument, vaultPath, setVaultPath, isLoading }}>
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
