# TICKET-9.2: Parser Intermedio (Mermaid/JSON a React)

## Descripción
Construir una capa intermedia que tome la respuesta de texto estructurado de la IA (Diagrama de Mermaid tipo Grafo o JSON tipado) y la convierta en una estructura de datos `GameState` válida (`Roadmap -> Module -> Missions`). Este parser debe manejar errores gracefully por si la IA alucina con el formato y debe asegurar que las misiones base estén conectadas lógicamente.

## Estado
- **Status**: Por Iniciar
