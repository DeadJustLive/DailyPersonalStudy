export const USER_MANUAL_CONTENT = `
# El Manual del Hechicero (Guía de Uso OPL)

Bienvenido, Buscador de Conocimiento. Esta es la guía oficial para utilizar el Santuario del Oráculo (OpenPrompt-Lang Teaching App).

## 1. El Oráculo (Asistente de IA)
El Oráculo es tu mentor principal.
- **Consultas**: Puedes preguntarle sobre las materias que estudias.
- **Memoria Semántica**: El Oráculo aprende de ti. Cada vez que le hablas o pides "Condensar Conocimiento", guarda un resumen de tu perfil en la Bóveda.
- **Analogías**: Si usas un "Grimorio", el Oráculo te explicará conceptos usando analogías de otras materias.

## 2. La Bóveda de Conocimiento (RAG)
La Bóveda es tu repositorio de apuntes.
- Puedes arrastrar archivos \`.md\`, \`.txt\` o \`.pdf\` en la vista de **Configuración**.
- **Oráculo Inquisidor**: Cada archivo subido es analizado. La IA extrae solo la información útil y descarta el ruido.
- **Embeddings**: Los apuntes útiles se transforman en "vectores matemáticos". Cuando hablas con el Oráculo, este busca automáticamente en tus apuntes para darte respuestas precisas.
- Si ves un botón "Generar Índices Faltantes", púlsalo para asegurarte de que tus apuntes puedan ser buscados por la IA.

## 3. Modelos Locales (Ollama)
Esta app respeta tu privacidad y funciona 100% offline si tienes **Ollama** instalado.
- Ve a **Configuración** y selecciona el modelo adecuado según tu memoria RAM.
- **Modelos recomendados**:
  - \`llama3\` o \`phi3\` para respuestas del Oráculo.
  - \`nomic-embed-text\` (se recomienda descargarlo) para que la Bóveda sea súper rápida generando vectores.

## 4. Materias y Grimorios
- En el botón superior izquierdo puedes seleccionar tu **Materia** actual.
- También puedes seleccionar un **Grimorio** (que agrupa varias materias) para tener un contexto holístico y permitir cruce de información.
`;
