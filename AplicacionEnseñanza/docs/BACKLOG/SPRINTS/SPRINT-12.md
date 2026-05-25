# SPRINT 12: Fundamentos de Convergencia y Meta-Materias

## Objetivo del Sprint
Establecer la infraestructura visual y de datos para soportar "Especializaciones" o "Meta-Materias", y conectar el Oráculo para que sea capaz de diagnosticar cuándo un usuario está listo para un curso de Prestigio basado en sus materias previas.

## Duración Estimada
2 Semanas

## Historias de Usuario / Tickets
- **TICKET-13.1:** Refactorización de `SubjectsView` (Agrupación y Estantes).
- **TICKET-13.2:** Motor de Detección de Convergencia (Oráculo leyendo progreso).
- **TICKET-13.3:** Prompting Avanzado para Generación de Meta-Curriculum.

## Criterios de Aceptación
- La vista de materias no es una lista plana; distingue entre Materias Base y Especializaciones.
- El Oráculo es capaz de analizar el estado del `GameState` y devolver un flag o evento notificando que se desbloqueó una nueva Especialización.
- Al aceptar una Especialización, se genera un roadmap híbrido conectando dos o más tecnologías (Ej: Rust + SQL).
