# TICKET-13.3: Prompting Avanzado para Generación de Meta-Curriculum

## Descripción
Cuando un usuario acepta una Especialización (Clase de Prestigio), el currículum generado no puede ser básico. Debe enfocarse en "Arquitectura", "Patrones de Diseño" y "Casos de Uso" que unan las materias base. El prompt de generación de roadmaps debe ser adaptado para soportar este "Modo Prestigio".

## Tareas
1. Modificar `aiService.generateCurriculum` (o crear `generateMetaCurriculum`) para que acepte un array de `baseSubjects` en lugar de una sola materia.
2. Afinar el System Prompt para indicar: *"Este es un curso de Clase de Prestigio. El jugador ya domina X e Y. No enseñes sintaxis básica. Genera misiones que consistan en unir ambos mundos conceptualmente (ej. Diseñar un pool de conexiones a la base de datos en Rust)"*.
3. Asegurar que las misiones generadas en este modo exijan respuestas más amplias (diseño de sistemas) y configuren al Oráculo en un nivel de exigencia mayor.

## Criterios de Aceptación
- Al generar una Especialización, el roadmap resultante contiene misiones transversales complejas.
- El Oráculo evalúa estas misiones exigiendo un pensamiento de nivel arquitectónico, no solo sintaxis.
