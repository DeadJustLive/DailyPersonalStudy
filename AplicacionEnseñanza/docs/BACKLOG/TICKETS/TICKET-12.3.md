# TICKET-12.3: Compilación de Apps (Android via Capacitor y Desktop via Tauri)

## Descripción
La interfaz web inmersiva está casi finalizada y los manejadores locales simulados están listos. Es momento de probar y compilar la aplicación para su distribución final. Primero debe asegurarse la versión móvil en Android utilizando Ionic Capacitor, y posteriormente, la versión de escritorio compilada con Tauri.

## Criterios de Aceptación
1. **Compilación Capacitor (Android):**
   - Sincronizar el build de Vite con Capacitor (`npx cap sync android`).
   - Solucionar problemas de Safe Areas (Notch de dispositivos móviles).
   - Generar el APK de prueba.
2. **Compilación Tauri (PC/Desktop):**
   - Asegurar que el sidecar de Ollama o las APIs locales funcionen desde el empaquetado de Tauri sin problemas de CORS.
   - Compilar un instalador base (`.exe` o `.AppImage`).
3. **Manejo de Rutas:** Asegurarse de que el router de React (en caso de usar HashRouter o BrowserRouter) sea compatible con el entorno file-based de Android/Tauri.

## Estado
- **Status**: Por Iniciar ⏳
