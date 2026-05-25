# TICKET-13.1: Refactorización de `SubjectsView` (Estantes y Categorización)

## Descripción
Actualmente, las materias se listan de forma plana. Con la introducción de Meta-Materias, la interfaz se volverá confusa. Es necesario implementar una estructura de "Estantes" o "Categorías" (ej. Fundamentos, Herramientas, Clases de Prestigio/Especializaciones).

## Tareas
1. Modificar el modelo de datos `Subject` o la forma en que se guardan en `GameState` para soportar una propiedad `category` o `isPrestige`.
2. Actualizar `SubjectsView.tsx` para renderizar las materias agrupadas por esta categoría.
3. Crear un bloque visual especial para las "Especializaciones" (Meta-Materias) que denote que son cursos avanzados generados por la convergencia de conocimientos.

## Criterios de Aceptación
- Las materias personalizadas y autogeneradas se ordenan correctamente en sus categorías.
- La interfaz se mantiene limpia independientemente de la cantidad de materias agregadas.
