// @use(kind)
// @kind(util)
import type { Level } from '../gameState';

export const level1: Level = {
  id: 'l1',
  title: 'Nivel 1: Explorador de Datos',
  description: 'Fundamentos de selección y formato.',
  status: 'completed',
  exercises: [
    { 
      id: 'e1_1', 
      title: 'Filtro Base (WHERE)', 
      description: 'En una consulta SELECT, ¿para qué se utiliza exactamente la cláusula WHERE? (Pregunta de Diagnóstico)', 
      xpValue: 10, completed: true, status: 'completed' 
    },
    { 
      id: 'e1_2', 
      title: 'Conteo y Agrupaciones', 
      description: '¿Cuál es la diferencia principal entre usar COUNT(*) y COUNT(nombre_columna) al agrupar datos? (Pregunta de Diagnóstico)', 
      xpValue: 20, completed: true, status: 'completed' 
    },
    { 
      id: 'e1_3', 
      title: 'Aplicación Práctica (SELECT)', 
      description: 'Escribe una consulta simple en Oracle SQL que devuelva los nombres (first_name) y salarios (salary) de una tabla llamada employees, mostrando únicamente a los que ganan más de $4,000, ordenados del salario más alto al más bajo.', 
      xpValue: 30, completed: true, status: 'completed' 
    },
    { 
      id: 'e1_4', 
      title: 'Análisis de Uniones (JOIN)', 
      description: 'Tienes una tabla de departamentos y una de empleados. Quieres obtener una lista de todos los departamentos, independientemente de si tienen empleados asignados o no. ¿Qué tipo de JOIN utilizarías y por qué?', 
      xpValue: 50, completed: true, status: 'completed' 
    },
  ],
};
