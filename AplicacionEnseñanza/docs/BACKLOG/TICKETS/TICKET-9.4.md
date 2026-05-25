# TICKET-9.4: Prueba de Nivel Inicial (Placement Test) y Pantalla de Generación

## Descripción
1. **Prueba de Nivel**: Antes de que la IA genere el árbol de habilidades definitivo, el usuario debe realizar una pequeña prueba (o subir ejercicios previamente resueltos) para que la IA determine su nivel inicial. 
2. **Micro-tareas Adaptativas**: Basado en la prueba, la IA estructurará tareas muy atómicas que aíslen problemas específicos de la materia para un aprendizaje paulatino.
3. **Pantalla de Generación (Wakelock)**: Durante la creación del currículo, se bloqueará la pantalla del dispositivo móvil para evitar que se apague (WakeLock API) y se mostrará un feedback del progreso: "Islas creadas: X / Total estimado".

## Estado
- **Status**: Por Iniciar
