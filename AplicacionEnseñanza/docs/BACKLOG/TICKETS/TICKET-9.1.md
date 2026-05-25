# TICKET-9.1: Lógica RAG para Generación de Curricula

## Descripción
Implementar el prompt y la rutina del motor local de IA que se dispara cuando un usuario selecciona un cuaderno inactivo (ej. Rust). La IA deberá:
1. Buscar conocimiento relevante en la Bóveda Local (usando el motor vectorial o directamente inyectando los `.md` subidos).
2. Generar el "Primer Módulo" de aprendizaje para el usuario.
3. Crear un mapa completo del viaje (Roadmap), retornando la estructura en formato estructurado.

## Estado
- **Status**: Por Iniciar
