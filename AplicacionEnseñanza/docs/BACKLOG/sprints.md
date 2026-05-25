# Roadmap & Sprints

## Sprint 1: Cimientos de Monitoreo y Arquitectura Modular (Completado)
- [x] [TICKET-1.1] Desarrollar un Plugin de Vite personalizado (`vite-plugin-local-logger.ts`).
- [x] [TICKET-1.2] Crear un hook en React (`useAILogger.ts`).
- [x] [TICKET-1.3] Refactorizar `src/data/gameState.ts` en `src/data/modules/`.

## Sprint 2: Experiencia de Usuario y Gamificación Avanzada (Completado)
- [x] [TICKET-2.1] Componente `Terminal` interactivo en `ActiveMission.tsx` con modal y log.
- [x] [TICKET-2.2] Refactorizar Navbar y eliminar `Sidebar`. Layout inmersivo 100% ancho.
- [x] [TICKET-2.3] Crear vista de Perfil y enlazar navegación dinámica de materias al roadmap.
- [x] [TICKET-2.4] Crear gestor CRUD para Modelos de IA en Ajustes.

## Sprint 3: Arquitectura Multiplataforma Híbrida (Por Iniciar)
- [ ] [TICKET-3.1] Integrar Ionic Capacitor (Android).
- [ ] [TICKET-3.2] Integrar Tauri (Desktop PC).
- [ ] [TICKET-3.3] Rediseño de Misiones: Panel lateral por Materia y Vista de Resolución Unificada.

## Sprint 4: ÉPICA 2 - Bóveda de Conocimiento (Pendiente)
- [ ] [TICKET-4.1] UI Ingesta de Conocimiento (Drag & Drop).
- [ ] [TICKET-4.2] Validación IA simulada.
- [ ] [TICKET-4.3] CRUD de Conocimiento.
- [ ] [TICKET-4.4] Exportación del Vault.

## Sprint 7: Infraestructura de Contextos por Materia (Pendiente)
- [ ] [TICKET-7.1] Crear carpeta y archivos `.md` de conocimiento por materia.
- [ ] [TICKET-7.2] Lógica de lectura de contexto y Bóveda.

## Sprint 8: Generador Dinámico de Misiones IA (Completado)
- [x] [TICKET-8.1] Adaptación de Chat Oculto en Misión para interactuar.
- [x] [TICKET-8.2] Integración con IA para feedback de Micro-Tareas.
- [x] [TICKET-8.3] Generación automática de la siguiente misión.

## Sprint 12: RAG, Grimorios y Distribución
- [ ] [TICKET-12.1] Arquitectura de Ingesta y Embeddings para Cuadernos.
- [ ] [TICKET-12.2] Sistema de Grimorios (Conexión de múltiples materias).
- [ ] [TICKET-12.3] Parser y Validador de Extracción de PDFs.
- [ ] [TICKET-12.4] Compilación de Apps (Android via Capacitor y Desktop via Tauri).
