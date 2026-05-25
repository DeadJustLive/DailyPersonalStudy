// @use(kind)
// @kind(util)
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SettingsProvider } from './context/SettingsContext';
import { VaultProvider } from './context/VaultContext';
import { GameStateProvider } from './context/GameStateContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <VaultProvider>
        <GameStateProvider>
          <App />
        </GameStateProvider>
      </VaultProvider>
    </SettingsProvider>
  </StrictMode>,
)
