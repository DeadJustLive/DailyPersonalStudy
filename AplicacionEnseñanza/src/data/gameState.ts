// @use(kind, limit)
// @kind(util)
// @limit(lines: 150)
export interface Exercise {
  id: string;
  title: string;
  description: string;
  schema?: string;
  expectedOutput?: string;
  xpValue: number;
  completed: boolean;
  status: 'locked' | 'active' | 'completed';
  dependencies?: string[]; // IDs of exercises that must be completed first
}

export interface Level {
  id: string;
  title: string;
  description: string;
  status: 'locked' | 'active' | 'completed';
  exercises: Exercise[];
}

export interface Concept {
  id: string;
  name: string;
  description: string;
  explanation: string;
  example: string;
  relatedConcepts: string[]; // IDs for edges
}

import { level1 } from './modules/module1-basics';
import { level2 } from './modules/module2-joins';
import { level3 } from './modules/module3-grouping';
import { level4 } from './modules/module4-analytical';

export interface CustomSubject {
  id: string;
  name: string;
  icon: string;
  context: string;
}

export interface GameState {
  player: {
    username: string;
    classTitle: string;
    age: number;
    avatarUrl: string;
    level: number;
    title: string;
    xp: number;
    nextLevelXp: number;
  };
  achievements: {
    id: string;
    title: string;
    description: string;
    unlocked: boolean;
    icon: string;
  }[];
  roadmaps: Record<string, Level[]>;
  activeSubjectId: string;
  concepts: Concept[];
  oracleContext?: string;
  customSubjects?: CustomSubject[];
}

export const gameState: GameState = {
  player: {
    username: 'nodead',
    classTitle: 'Data Engineer en entrenamiento',
    age: 25,
    avatarUrl: '',
    level: 3,
    title: 'Maestro de las Agrupaciones',
    xp: 550,
    nextLevelXp: 1000,
  },
  achievements: [
    {
      id: 'a1',
      title: 'El Formateador',
      description: 'Otorgado por el uso perfecto de TO_CHAR y formatos de moneda en el Parcial 1.',
      unlocked: true,
      icon: '🏅',
    },
    {
      id: 'a2',
      title: 'Despertar Lógico',
      description: 'Otorgado por comprender que SQL no se ejecuta como se escribe.',
      unlocked: true,
      icon: '🧠',
    },
  ],
  roadmaps: {
    'sql': [
      level1,
      level2,
      level3,
      level4,
    ]
  },
  activeSubjectId: 'sql',
  customSubjects: [],
  concepts: [
    {
      id: 'c1',
      name: 'SELECT',
      description: 'Extrae columnas de una tabla.',
      explanation: 'La instrucción SELECT se usa para seleccionar datos de una base de datos. Los datos devueltos se almacenan en una tabla de resultados, a veces llamada result-set.',
      example: 'SELECT columna1, columna2 FROM tabla_nombre;',
      relatedConcepts: []
    }
  ],
  oracleContext: "El hechicero es un estudiante dedicado que busca dominar la magia de las bases de datos (SQL). Ha demostrado buena habilidad en consultas básicas, pero necesita guía conceptual en Group By y Joins.",
};
