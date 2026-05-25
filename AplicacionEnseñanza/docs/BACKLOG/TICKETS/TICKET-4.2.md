# TICKET-4.2: Pipeline de Validación IA

## Descripción
Antes de inyectar un documento en la base de datos de conocimiento de la IA, el sistema debe analizarlo para determinar su relevancia (ej. rechazar archivos que no tengan que ver con programación). Por ahora, implementaremos la UI de este flujo conectada a un logger.

## Criterios de Aceptación
1. Al capturar un archivo (del TICKET-4.1), mostrar una barra de progreso circular o mensaje "Analizando contexto...".
2. Ejecutar un setTimeout simulando la lectura.
3. Emitir un log en `useAILogger` indicando que un archivo requiere análisis.
4. Mostrar un Modal/Toast con la conclusión simulada (Aprobado/Rechazado). Si es Aprobado, pasarlo al estado global de Bóveda.

## Estado
- **Status**: Completado ✅
