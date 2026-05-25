// @use(kind)
// @kind(util)
import type { Level } from '../gameState';

export const level4: Level = {
  id: 'l4',
  title: 'Nivel 4: Hechicero Analítico',
  description: 'Funciones analíticas y subconsultas complejas.',
  status: 'locked',
  exercises: [
    { id: 'e4_1', title: 'Common Table Expressions (WITH)', description: '', xpValue: 150, completed: false, status: 'locked' },
    { id: 'e4_2', title: 'Subconsultas Correlacionadas', description: '', xpValue: 150, completed: false, status: 'locked' },
    { id: 'e4_3', title: 'Window Functions', description: '', xpValue: 200, completed: false, status: 'locked' },
  ],
};
