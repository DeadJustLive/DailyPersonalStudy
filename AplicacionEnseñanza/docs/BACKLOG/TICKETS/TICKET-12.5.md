# TICKET-12.5: Tutorial de Bordo y Asistente Nativo (El Manual del Hechicero)

## Descripción
Para facilitar el uso de la aplicación, el "Oráculo" debe poder responder preguntas no solo sobre materias de estudio, sino sobre la propia aplicación (Ej. "¿Cómo añado un modelo de IA?", "¿Para qué sirve la Bóveda?"). Para ello, escribiremos un manual de uso en Markdown y lo inyectaremos como un "Documento Core" en la bóveda usando nuestro nuevo motor de Embeddings. Además, se diseñará un tutorial guiado (o flujo de bienvenida) la primera vez que se abre la app.

## Criterios de Aceptación
1. **Manual Markdown:** Crear un archivo `USER_MANUAL.md` que explique las mecánicas del juego, la configuración de IA local (Ollama) y el sistema de Bóveda.
2. **Inyección de Sistema:** Al iniciar la aplicación por primera vez, este manual debe ser procesado (generando su embedding) y guardado en la bóveda con el flag `isCore: true` (para que el usuario no pueda borrarlo).
3. **Tutorial Guiado:** Un Modal o Tooltip de bienvenida que se muestra si no hay historial, invitando al jugador a preguntarle al Oráculo cómo empezar.
4. **Verificación RAG:** El usuario debe poder preguntarle al Oráculo "¿Cómo conecto Ollama?" y recibir una respuesta basada en el manual.

## Estado
- **Status**: Por Iniciar ⏳
