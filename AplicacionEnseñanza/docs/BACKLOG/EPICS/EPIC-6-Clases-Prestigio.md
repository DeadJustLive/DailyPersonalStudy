# EPIC-6: Evolución de IA y Clases de Prestigio (Convergencia de Conocimiento)

## Descripción
Esta épica aborda la evolución del sistema de Materias desde un modelo plano (listado de asignaturas) hacia un sistema de **"Árboles de Habilidades Avanzadas" o "Clases de Prestigio"**, emulando las mecánicas de los RPGs. El objetivo es que la IA (El Oráculo) evalúe constantemente el progreso transversal del jugador en múltiples materias y, al detectar sinergias (Ej: dominio en SQL + Rust), genere automáticamente **Meta-Materias Especializadas** (Ej: "Sistemas de Alta Disponibilidad").

## Objetivos
1. **Organización de Interfaz (Estantes de Conocimiento):** Refactorizar `SubjectsView` para agrupar materias base y diferenciarlas de los "Cursos de Prestigio" o Meta-Materias.
2. **Motor de Detección de Sinergias:** Implementar un mecanismo donde el Oráculo escanee el `Vault` (Grimorio) y la XP de las materias completadas para determinar si el usuario califica para una "Evolución".
3. **Generación de Cursos Especializados:** Ampliar `generateCurriculum` para que acepte un contexto "Meta" (combinando múltiples materias) y genere misiones orientadas a *Arquitectura y Casos de Uso Reales* en lugar de sintaxis básica.

## Alcance
- Modificaciones en la UI de Materias y Home (Visualización de "Continentes" o "Especialidades").
- Actualización de los Prompts Socráticos para el rol de Meta-Tutoría.
- Modificación de `GameState` para soportar desbloqueos de Meta-Materias y condiciones de victoria transversales.
