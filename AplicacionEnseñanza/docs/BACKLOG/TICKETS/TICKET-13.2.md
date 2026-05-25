# TICKET-13.2: Motor de Detección de Convergencia (Cronjob del Oráculo)

## Descripción
Para que las Clases de Prestigio se sientan orgánicas, el Oráculo debe monitorear pasivamente el progreso del usuario. Necesitamos un mecanismo (trigger) que se ejecute al completar ciertas misiones o subir de nivel, que envíe el perfil del jugador a la IA para evaluar si ha alcanzado una "Masa Crítica" de conocimiento en materias dispares.

## Tareas
1. Crear una función `evaluatePrestigeEligibility(gameState: GameState): Promise<PrestigeRecommendation | null>` en `aiService.ts`.
2. Esta función enviará un resumen de las materias completadas y tags del Grimorio a la IA.
3. Si la IA detecta una sinergia (ej. Rust al 80% y SQL al 100%), devuelve un objeto con la propuesta de la Meta-Materia (Título, Justificación Socrática, Prerrequisitos cumplidos).
4. Integrar la llamada a esta función en el ciclo de finalización de misiones o en el componente `ProfileView` de forma asíncrona.

## Criterios de Aceptación
- La IA puede leer el progreso y deducir combinaciones lógicas de materias existentes.
- Si se encuentra una sinergia, la aplicación la registra en el estado local para notificar al usuario.
