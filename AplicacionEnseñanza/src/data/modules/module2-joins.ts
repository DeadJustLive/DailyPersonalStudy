// @use(kind)
// @kind(util)
import type { Level } from '../gameState';

export const level2: Level = {
  id: 'l2',
  title: 'Nivel 2: Guerrero del JOIN',
  description: 'Uniones, filtrado y mentalidad del motor.',
  status: 'active',
  exercises: [
    { id: 'e2_1', title: 'Inner Join Básico', description: '', xpValue: 50, completed: true, status: 'completed' },
    { id: 'e2_2', title: 'Left/Right Join', description: '', xpValue: 50, completed: true, status: 'completed' },
    { id: 'e2_3', title: 'Orden de Ejecución SQL', description: '', xpValue: 100, completed: true, status: 'completed' },
    { 
      id: 'e2_4', 
      title: 'Desafío #1: Reporte con HAVING', 
      description: 'Necesito un reporte que me muestre el ID del departamento y la cantidad de empleados que trabajan allí. Solo me interesan los departamentos con más de 5 empleados en total. Ordena de mayor a menor cantidad.', 
      xpValue: 50, completed: false, status: 'active' 
    },
    { 
      id: 'e2_5', 
      title: 'Desafío #2: LEFT JOIN vs INNER JOIN', 
      description: 'Necesito ver el nombre del departamento y de los empleados que trabajan allí. Solo quiero ver a los empleados que ganen más de $5000. Cuidado con la trampa del WHERE y los nulos.', 
      xpValue: 50, completed: true, status: 'completed' 
    },
  ],
};
