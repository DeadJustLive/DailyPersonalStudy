# TICKET-12.1: Arquitectura de Ingesta y Embeddings para Cuadernos

## Descripción
Definir e implementar el proceso concreto de estructuración de información para ingerir documentos utilizando vector embeddings. El objetivo es que los datos ingeridos se procesen de forma modular, permitiendo que cada "cuaderno" (materia) consulte los embeddings específicos que le corresponden sin mezclar el contexto de manera indeseada, pero logrando búsquedas semánticas precisas.

## Criterios de Aceptación
1. **Definición del Pipeline de Ingesta:** Establecer el flujo (Texto Crudo -> Chunking -> Creación de Embeddings -> Almacenamiento en DB Vectorial Local o en Memoria).
2. **Estructura de Datos:** Definir el esquema JSON/SQLite para enlazar cada *chunk* de embedding a un ID de "Cuaderno" específico (`subjectId`).
3. **Integración con Oráculo:** El sistema debe proveer una función `queryEmbeddings(subjectId, query)` que recupere el contexto relevante antes de enviarlo al prompt del Oráculo.
4. **Documentación:** Un diagrama de flujo Mermaid documentando el ciclo de vida de un archivo subido hasta convertirse en conocimiento embebido.

## Estado
- **Status**: Por Iniciar ⏳
