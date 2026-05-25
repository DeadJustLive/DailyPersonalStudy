# ÉPICA 5: Árboles de Habilidad y Curricula Dinámica

## Contexto
Actualmente los roadmaps son estáticos y codificados (como se ve en `gameState.ts`). La meta de esta épica es permitir que la IA, alimentada por el Vault de Conocimiento, pueda orquestar un viaje de aprendizaje completo desde cero cada vez que el jugador inicie una nueva materia o "cuaderno".

## Objetivos
1. **Generación Dinámica de Roadmap**: Cuando el usuario activa una materia sin inicializar, la IA consulta el Vault de Conocimiento. Si encuentra material relevante (ej. sobre Rust), estructura un índice temático y define los módulos lógicos (misiones base).
2. **Visualización de Islas/Árboles de Habilidades**: Transformar la UI de materias de una simple lista a una representación visual de tipo "Árbol de Habilidades" o "Archipiélago de Islas".
3. **Formatos Intermedios**: La IA exportará la estructura generada en un formato estandarizado (como JSON o diagramas de Mermaid) que el Frontend parseará e interpretará para dibujar la interfaz con React y TailwindCSS.

## Sprints Asociados
- **SPRINT 9**: IA para Generación de Curricula y UI de Árbol de Habilidades.
