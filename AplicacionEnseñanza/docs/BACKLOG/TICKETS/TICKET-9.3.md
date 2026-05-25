# TICKET-9.3: UI de Árbol de Habilidades (Gamificación Visual)

Dejar atrás la UI plana de "Roadmap" estática y desarrollar un componente visual gamificado interactivo. Utilizando los datos parseados de la IA, el Frontend deberá dibujar un "Archipiélago" o "Árbol de Habilidades" (Skill Tree) usando Tailwind CSS.

### Arquitectura Técnica (Decisión del Usuario)
- Se creará un componente React modular que actuará como **nodo de una estructura de datos enlazada**.
- Este nodo soportará ramificaciones (desbloqueando 1, 2, 3 o más nodos siguientes).
- Para mantener la complejidad bajo control y la UI limpia, se ordenará visualmente similar a un árbol binario o un Grafo Dirigido Acíclico (DAG), fluyendo estrictamente de acuerdo con el orden de aprendizaje dictado por la documentación (Vault).
- Cada nodo representa una misión o concepto, conectándose visualmente mediante líneas (SVG/Tailwind). Los nodos bloqueados estarán oscurecidos y los superados brillarán en color primario.

## Estado
- **Status**: Por Iniciar
