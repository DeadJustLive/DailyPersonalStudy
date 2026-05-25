# Backlog Inicial de Refactorización y Deuda Técnica

## Deuda Técnica Detectada
1. **Archivos CSS Residuales**: `src/App.css` contiene código base de Vite que ya no se utiliza tras la migración a Tailwind CSS.
2. **Estado Global Acoplado**: El archivo `src/data/gameState.ts` contiene datos *hardcodeados*. En futuras iteraciones, el estado inicial debería hidratarse desde un JSON o una API para mantener la limpieza de la lógica.
3. **Componentes Monolíticos**: 
   - `Sidebar.tsx` maneja simultáneamente el perfil del usuario, la barra de XP, los logros y el árbol de habilidades. Debería dividirse en componentes más pequeños (`PlayerProfile.tsx`, `XpBar.tsx`, `SkillTree.tsx`).
4. **Falta de Testing**: No existen pruebas unitarias (ej. Vitest) para validar que la lógica de cálculo de XP o el selector de misiones activas funcionen correctamente ante cambios de estado.

## Tareas Propuestas
- [ ] Eliminar `src/App.css` y limpiar referencias.
- [ ] Refactorizar `Sidebar.tsx` en sub-componentes.
- [ ] Implementar Vitest para la validación de la lógica del Roadmap.
