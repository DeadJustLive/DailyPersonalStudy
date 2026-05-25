// @use(kind)
// @kind(util)

export interface AIGenerationRequest {
  systemPrompt: string;
  schema?: string;
  taskDescription: string;
  userCode: string;
  modelIdentifier?: string;
}

import type { Concept } from '../data/gameState';

export interface AIGenerationResponse {
  feedback: string;
  isCorrect: boolean;
}

export interface GeneratedCurriculum {
  levels: {
    id: string;
    title: string;
    description: string;
    exercises: {
      id: string;
      title: string;
      description: string;
      taskDescription: string;
      xpValue: number;
      dependencies: string[];
    }[];
  }[];
}

interface AIModelConfig {
  id: string;
  name: string;
  provider: string;
  apiKey: string;
}

const getActiveModel = (): AIModelConfig => {
  try {
    const saved = localStorage.getItem('opl_ai_models');
    if (saved) {
      const models = JSON.parse(saved);
      const active = models.find((m: any) => m.isDefault);
      if (active) return active;
    }
  } catch (e) {}
  return { id: 'ollama-local', name: 'llama3', provider: 'Ollama', apiKey: '' };
};

const executePrompt = async (
  endpointType: 'chat' | 'generate',
  promptOrMessages: any,
  options: { format?: 'json' } = {}
): Promise<string> => {
  const modelConfig = getActiveModel();
  
  const callOllama = async (modelName: string) => {
    const url = `http://localhost:11434/api/${endpointType}`;
    const body: any = {
      model: modelName,
      stream: false,
      ...(options.format && { format: options.format })
    };
    if (endpointType === 'chat') {
      body.messages = promptOrMessages;
    } else {
      body.prompt = promptOrMessages;
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Ollama API error: ${res.status}`);
    const data = await res.json();
    return endpointType === 'chat' ? (data.message?.content || '') : (data.response || '');
  };

  if (modelConfig.provider === 'OpenRouter' || modelConfig.provider === 'Custom') {
    try {
      const messages = endpointType === 'chat' 
        ? promptOrMessages 
        : [{ role: 'user', content: promptOrMessages }];

      const url = modelConfig.provider === 'Custom' && modelConfig.baseUrl 
        ? `${modelConfig.baseUrl.replace(/\/$/, '')}/chat/completions`
        : 'https://openrouter.ai/api/v1/chat/completions';

      const res = await fetch(url, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${modelConfig.apiKey}`
        },
        body: JSON.stringify({
          model: modelConfig.name,
          messages: messages,
          ...(options.format === 'json' && { response_format: { type: "json_object" } })
        }),
      });
      if (!res.ok) throw new Error(`${modelConfig.provider} API error: ${res.status}`);
      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    } catch (e) {
      console.warn(`${modelConfig.provider} API Failed. Fallback to local Ollama llama3...`, e);
      return callOllama('llama3'); // Fallback to local
    }
  } else {
    // Default Ollama
    return callOllama(modelConfig.name);
  }
};

/**
 * Servicio para conectarse al LLM (Ollama / OpenRouter) y evaluar misiones.
 */
export const aiService = {
  async generateFeedback(req: AIGenerationRequest): Promise<AIGenerationResponse> {
    const prompt = `
[SYSTEM PROMPT]
${req.systemPrompt}

[MISSION CONTEXT]
Misión: ${req.taskDescription}
Esquema disponible: ${req.schema || 'Ninguno'}

[USER INPUT / CODE]
El jugador ha enviado el siguiente código o consulta (si está vacío, significa que está solicitando su primera tarea o pista para esta misión):
\`\`\`
${req.userCode}
\`\`\`

Eres un MENTOR ITERATIVO. Sigue estas reglas:
1. Si el código está VACÍO, saluda brevemente y asínale el PRIMER DESAFÍO TÉCNICO o tarea específica sobre el tema de esta misión.
2. Si el código no está vacío, evalúalo. Da feedback conciso (sin darle la respuesta completa si se equivoca).
3. Si el código resuelve el desafío actual de forma correcta, NO termines la misión inmediatamente a menos que consideres que ya dominó el tema completo. En su lugar, dale un SIGUIENTE DESAFÍO ligeramente más difícil.
4. Si el código es correcto y consideras que ya ha superado suficientes subtareas para dominar esta misión, felicítalo y añade EXACTAMENTE la palabra clave "[CORRECTO]" (con los corchetes) en tu respuesta. Esto marcará la misión como completada en el sistema.
    `.trim();

    try {
      const text = await executePrompt('generate', prompt);
      const isCorrect = text.includes('[CORRECTO]');

      return {
        feedback: text.replace('[CORRECTO]', '').trim(),
        isCorrect
      };
    } catch (error) {
      console.error('Error connecting to AI:', error);
      return {
        feedback: "Error de red: No se pudo conectar a la IA. Asegúrate de tener conexión a internet o Ollama corriendo.",
        isCorrect: false
      };
    }
  },

  async generateCurriculum(subject: string, diagnosticText: string, studyContext?: string): Promise<GeneratedCurriculum> {
    const focusContext = studyContext ? `\nEnfoque y contexto de estudio solicitado: "${studyContext}"\nAdapta todo el contenido, ejemplos y enfoque a este contexto específicamente.` : `\nEnfoque por defecto: Aprender desde cero, adaptando el contenido con micro-tasking y pasos atómicos.`;

    const prompt = `
Eres el "Game Master" de un RPG de aprendizaje. Tu objetivo es generar un árbol de habilidades (Curriculum) para la materia "${subject}".
El jugador ha realizado una prueba de nivel y ha dado esta respuesta:
"${diagnosticText}"
${focusContext}

Basado en su nivel actual y el enfoque, diseña un currículo dividido en Niveles lógicos. Cada nivel tiene Ejercicios (misiones).
Cada ejercicio DEBE tener un array "dependencies" con los IDs de los ejercicios que deben completarse antes. El primer ejercicio no tiene dependencias.
Responde ÚNICA Y EXCLUSIVAMENTE con un JSON válido usando el siguiente esquema (no añadas explicaciones, solo el JSON):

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
          "taskDescription": "Tarea técnica concreta a resolver en markdown",
          "xpValue": 100,
          "dependencies": []
        }
      ]
    }
  ]
}
`.trim();

    try {
      const text = await executePrompt('generate', prompt, { format: 'json' });
      let jsonText = text;
      const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (match) {
        jsonText = match[1];
      }
      return JSON.parse(jsonText.trim()) as GeneratedCurriculum;
    } catch (error) {
      console.error('Error generating curriculum:', error);
      throw error;
    }
  },

  async generateDiagnosticQuestion(subject: string, difficulty: 'Basica' | 'Intermedia' | 'Avanzada'): Promise<string> {
    const prompt = `
Eres un evaluador técnico. Genera UNA ÚNICA PREGUNTA de nivel ${difficulty} sobre "${subject}".
La pregunta debe ser atómica y responderse en máximo 3 líneas de código o texto.
Solo devuelve el texto de la pregunta, sin saludos ni introducciones.
`.trim();

    try {
      const text = await executePrompt('generate', prompt);
      return text.trim();
    } catch (error) {
      console.error('Error generating diagnostic question:', error);
      return `¿Puedes escribir un ejemplo básico de código en ${subject}?`;
    }
  },

  async evaluateDiagnosticAnswer(question: string, answer: string): Promise<{isCorrect: boolean, feedback: string, achievement?: {title: string, description: string, icon: string}}> {
    const prompt = `
Pregunta: "${question}"
Respuesta del usuario: "${answer}"

Evalúa si la respuesta es conceptualmente correcta.
Responde estrictamente en formato JSON con la siguiente estructura:
{
  "isCorrect": boolean,
  "feedback": "Breve explicación de por qué es correcto o incorrecto (1 oración)",
  "achievement": null // Opcional. SI y SÓLO SI el usuario dio una respuesta excepcionalmente buena o demostró un gran conocimiento, devuelve un objeto: { "title": "Nombre Épico", "description": "Por qué lo ganó", "icon": "emoji" }
}
`.trim();

    try {
      const text = await executePrompt('generate', prompt, { format: 'json' });
      return JSON.parse(text.trim());
    } catch (error) {
      console.error('Error evaluating diagnostic answer:', error);
      return { isCorrect: true, feedback: "Asumiremos que es correcto por un fallo de conexión." };
    }
  },

  async extractConcepts(subject: string): Promise<Concept[]> {
    const prompt = `
Eres un maestro experto. Extrae 5 conceptos fundamentales y atómicos sobre "${subject}".
Responde estrictamente en formato JSON:
[
  {
    "id": "c_unico",
    "name": "Nombre del Concepto",
    "description": "Descripción corta",
    "explanation": "Explicación detallada de cómo funciona",
    "example": "Ejemplo de código o uso",
    "relatedConcepts": []
  }
]
`.trim();

    try {
      const text = await executePrompt('generate', prompt, { format: 'json' });
      return JSON.parse(text.trim()) as Concept[];
    } catch (error) {
      console.error('Error extracting concepts:', error);
      return [];
    }
  },

  async generateBossTest(subject: string): Promise<{questions: {q: string, a: string}[]}> {
    const prompt = `
Eres el Jefe Final (Boss) de un nivel.
Genera un test de 10 preguntas desafiantes sobre "${subject}".
Las preguntas deben requerir respuestas de texto corto (código o concepto).
Responde STRICTAMENTE en este formato JSON:
{ "questions": [ { "q": "pregunta", "a": "respuesta esperada" } ] }
`;
    try {
      const response = await executePrompt('generate', prompt);
      const text = (response as any).response || (response as any).choices?.[0]?.message?.content || (typeof response === 'string' ? response : "");
      const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error('Error generating boss test:', error);
      return { questions: [{ q: `Pregunta de emergencia sobre ${subject}`, a: 'ok' }] };
    }
  },

  async generateReviewTest(subject: string, notesContext: string): Promise<{questions: {q: string, a: string}[]}> {
    const prompt = `
Eres un examinador de repaso inteligente. 
El estudiante ha guardado los siguientes apuntes sobre "${subject}":
---
${notesContext}
---
Genera un test de 5 preguntas desafiantes basadas ESTRICTAMENTE en estos apuntes para evaluar su retención.
Las preguntas deben requerir respuestas de texto corto (código o concepto clave).
Responde STRICTAMENTE en este formato JSON:
{ "questions": [ { "q": "pregunta basada en los apuntes", "a": "respuesta esperada" } ] }
`;
    try {
      const response = await executePrompt('generate', prompt);
      const text = (response as any).response || (response as any).choices?.[0]?.message?.content || (typeof response === 'string' ? response : "");
      const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error('Error generating review test:', error);
      return { questions: [{ q: `¿Cúal es el concepto principal de tus apuntes sobre ${subject}?`, a: 'ok' }] };
    }
  },

  async askOracle(messages: {role: 'user'|'assistant', content: string}[], subject: string, contextProfile: string = "", allSubjects: string[] = []): Promise<string> {
    const systemPrompt = `Eres el Oráculo místico del Conocimiento.
El hechicero está estudiando actualmente estas materias: ${allSubjects.length > 0 ? allSubjects.join(', ') : subject}.
El foco principal de su consulta en este momento es: "${subject}".
Puedes ayudarle y responderle preguntas sobre cualquiera de las materias que estudia.
Respondes a las dudas del hechicero de forma técnica y precisa, pero usando sutilmente un tono místico, mágico y sabio (referencias a magia, maná, hechizos, grimorios).
Mantén tus respuestas relativamente cortas y directas al punto técnico. No resuelvas las tareas por el usuario, dales pistas o explica los conceptos que no entienden.

CONTEXTO DEL HECHICERO (Lo que sabes de él):
${contextProfile}`;

    const apiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages
    ];

    try {
      const text = await executePrompt('chat', apiMessages);
      return text || "El oráculo está en silencio...";
    } catch (error) {
      console.error('Error asking oracle:', error);
      return "El oráculo ha perdido su conexión con el éter mágico (Error de conexión a la IA local).";
    }
  },

  async condenseOracleContext(chatHistory: {role: 'user'|'assistant', content: string}[], previousContext: string = ""): Promise<string> {
    const historyText = chatHistory.map(m => `${m.role === 'user' ? 'Jugador' : 'Oráculo'}: ${m.content}`).join('\n');
    const prompt = `
Eres un analista de perfiles educativos. 
Tienes un "Contexto Actual" de un estudiante y un "Historial de Chat Reciente".
Tu tarea es leer el historial y actualizar el contexto del estudiante, resumiendo su nivel, en qué se equivoca, qué sabe bien y cómo le gusta ser tratado (por ejemplo si la IA lo conoce por nombre o tiene cierta familiaridad).

CONTEXTO ACTUAL:
${previousContext || "No hay contexto previo. Es la primera vez que interactúan."}

HISTORIAL RECIENTE:
${historyText}

Devuelve ÚNICAMENTE el nuevo texto de contexto actualizado y condensado (máximo 4-5 oraciones). No incluyas saludos ni explicaciones, solo el perfil.
`.trim();

    try {
      const text = await executePrompt('generate', prompt);
      return text.trim();
    } catch (error) {
      console.error('Error condensing context:', error);
      return previousContext; // Fallback to old context on error
    }
  }
};
