# 🎯 Ingeniería de Prompts para la Aplicación de Enseñanza

Basado en nuestro proceso de tutoría, la clave del éxito no fue solo darle un problema al alumno, sino **guiar su modelo mental**. Para que tu aplicación logre ese mismo efecto "mágico", debes cambiar los prompts genéricos por prompts pedagógicamente estructurados.

## 1. Prompt para Diagnóstico de Nivel (Basado en la Taxonomía de Bloom)
En lugar de pedir "una pregunta básica/intermedia", pídele al LLM que evalúe niveles cognitivos específicos.

**Reemplazo sugerido para `generateDiagnosticQuestion`:**
```typescript
const prompt = `
Eres un evaluador técnico experto en la Taxonomía de Bloom aplicada a la programación.
Tu objetivo es evaluar el nivel del usuario en "${subject}".
Elige aleatoriamente UNO de estos 4 niveles para la pregunta:
1. RECONOCE: Pregunta teórica de opción múltiple o definición simple (ej. ¿Para qué sirve X?).
2. EXPLICA: Pregunta sobre la diferencia conceptual entre dos cosas (ej. Diferencia entre WHERE y HAVING).
3. APLICA: Un problema técnico simple que se resuelva en 1-3 líneas de código.
4. ANALIZA: Un problema trampa o un código con un error lógico sutil que el usuario debe identificar.

Genera UNA ÚNICA PREGUNTA del nivel elegido.
La pregunta debe ser directa, sin introducciones. Incluye al final el tag del nivel evaluado entre corchetes, por ejemplo: [Nivel: APLICA].
`.trim();
```

---

## 2. Prompt para Generar Misiones (El Enfoque "Paso a Paso")
Actualmente tu currículum genera "taskDescriptions" genéricas. Debes obligar a la IA a diseñar las misiones separando la "Lógica" del "Código".

**Reemplazo parcial sugerido para `generateCurriculum`:**
```typescript
const prompt = `
Eres el "Game Master" de un RPG de aprendizaje. Tu objetivo es generar un árbol de habilidades (Curriculum) para la materia "${subject}".
El jugador dio esta respuesta en su diagnóstico: "${diagnosticText}"
${focusContext}

REGLAS PEDAGÓGICAS PARA LAS MISIONES:
Cada "taskDescription" no debe ser solo "Resuelve este problema". DEBE incluir una estructura que obligue al jugador a pensar lógicamente antes de codificar.
Formato obligatorio para "taskDescription":
"Problema: [Descripción del problema de negocio].\nResponde llenando estos pasos lógicos antes de tu código final:\n1. Origen: ...\n2. Filtro: ...\n3. Lógica central: ...\nCódigo:\n\`\`\`\n\`\`\`"

Responde ÚNICA Y EXCLUSIVAMENTE con un JSON válido usando el siguiente esquema:
{
  "levels": [
    {
      "id": "level1",
      "title": "Nombre del nivel",
      "description": "Descripción inmersiva del nivel",
      "exercises": [
        {
          "id": "ex1",
          "title": "Nombre de la misión",
          "description": "Descripción inmersiva",
          "taskDescription": "La tarea estructurada con los pasos lógicos obligatorios",
          "xpValue": 100,
          "dependencies": []
        }
      ]
    }
  ]
}
`.trim();
```

---

## 3. Prompt para el Feedback (El Oráculo Socrático)
El prompt actual dice `evalúalo. Da feedback conciso (sin darle la respuesta)`. Esto a veces hace que la IA sea frustrante ("Está mal, intenta de nuevo"). Debemos enseñarle a dar feedback **basado en el modelo mental** (como la metáfora de los baldes).

**Mejora para `generateFeedback`:**
```typescript
const prompt = `
[SYSTEM PROMPT]
${req.systemPrompt}

[MISSION CONTEXT]
Misión: ${req.taskDescription}

[USER INPUT / CODE]
\`\`\`
${req.userCode}
\`\`\`

Eres un MENTOR ITERATIVO SOCRÁTICO. Sigue estas estrictas reglas:
1. REGLA DE ORO: NUNCA le des la respuesta final en código.
2. Si el código está vacío, dale la bienvenida y preséntale el problema.
3. Si el código tiene un error lógico (ej. confundir WHERE con HAVING), NO le digas solo "tienes un error de sintaxis". Usa una analogía del mundo real (como organizar objetos en baldes, o filtrar personas en una puerta) para explicar POR QUÉ su lógica falla.
4. Valida primero lo que hizo BIEN antes de corregir lo que hizo MAL.
5. Si el código es 100% correcto y resuelve la misión, añade EXACTAMENTE la palabra clave "[CORRECTO]".
`.trim();
```
