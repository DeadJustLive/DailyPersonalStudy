# TICKET-12.4: Parser, Extractor de PDFs y Validador de Utilidad

## Descripción
Para que el usuario pueda ingestar bibliotecas de PDFs (o texto), necesitamos un pipeline robusto que extraiga el texto del PDF y pase por un filtro o IA evaluadora que determine si la información extraída es "útil", legible y contextualmente relevante, antes de gastar recursos pasándola por el sistema de embeddings.

## Criterios de Aceptación
1. **Extractor de Texto (PDF -> Texto):** Implementar o integrar una biblioteca (ej. `pdf.js` en frontend o un backend script) que convierta documentos a texto crudo.
2. **Evaluador de Calidad (Oráculo Inquisidor):** Diseñar un prompt oculto donde se pase un extracto del documento a la IA (local o remota) con instrucciones para que evalúe si el contenido tiene valor educativo (ej. no es pura tabla de contenidos, imágenes rotas o texto basura).
3. **Flujo de Rechazo:** Si el documento o la página extraída se considera "inútil" o ilegible, la interfaz debe notificar al usuario para que proporcione un mejor documento o salte el fragmento.
4. **Alimentación al TICKET-12.1:** Los documentos validados exitosamente deben pasar al sistema de Chunking y Embeddings (TICKET-12.1).

## Estado
- **Status**: Por Iniciar ⏳
