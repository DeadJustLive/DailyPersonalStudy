# TICKET-4.1: Interfaz de Ingesta de Conocimiento (Drag & Drop)

## Descripción
En la vista de `SettingsView`, sección "Importar Documentos", necesitamos habilitar que la caja reaccione cuando el usuario arrastra un archivo encima (drag & drop en PC) o abre el selector nativo al tocarlo (en móviles).

## Criterios de Aceptación
1. Modificar el div de "Importar Documentos" para usar eventos `onDragOver`, `onDragLeave` y `onDrop`.
2. Añadir un `input type="file" className="hidden"` para capturar clicks (móviles).
3. Capturar el archivo (ej. `txt`, `pdf`, `md`) y guardarlo en el estado temporal para proceder al TICKET-4.2 (Validación IA).
4. El borde de la caja debe cambiar de color (`primary-glow`) cuando un archivo está siendo arrastrado encima.

## Estado
- **Status**: Completado ✅
