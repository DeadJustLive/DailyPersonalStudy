# TICKET-11.2: El Oráculo (Consulta y Guardado de Respuestas)

## Descripción
Implementar un botón global (o integrado en la interfaz de la misión) que abre "El Oráculo", un punto de resolución de dudas directas.
- No es un chat continuo, sino una consulta directa (pregunta -> respuesta).
- La respuesta será generada con IA, aprovechando el sistema de markdown y matemáticas.
- Debe incluir un botón en la interfaz de respuesta que diga "Guardar en mis apuntes", lo cual volcará la consulta y la explicación al sistema de archivos local (`std::fs`) gestionado en el Sprint 6/10.

## Estado
- **Status**: Por Iniciar
