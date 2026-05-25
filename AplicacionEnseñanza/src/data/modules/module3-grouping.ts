// @use(kind)
// @kind(util)
import type { Level } from '../gameState';

export const level3: Level = {
  id: 'l3',
  title: 'Nivel 3: Maestro de las Agrupaciones',
  description: 'Agrupaciones e inserciones masivas.',
  status: 'active',
  exercises: [
    { id: 'e3_1', title: 'GROUP BY como un profesional', description: '', xpValue: 100, completed: true, status: 'completed' },
    { 
      id: 'e3_2', 
      title: 'INSERT INTO ... SELECT (Inserciones Masivas)', 
      description: 'Misión Actual - El eslabón perdido de tu Parcial.\n\n**Objetivo**: Poblar la tabla de resumen histórico a partir de las transacciones diarias.\nEscribe tu respuesta en nuestro chat y yo la evaluaré y te daré los puntos de experiencia.', 
      schema: '-- Tablas de origen y destino:\nCREATE TABLE ventas_diarias (\n  id_venta NUMBER,\n  fecha DATE,\n  monto NUMBER\n);\n\nCREATE TABLE resumen_mensual (\n  mes VARCHAR2(7),\n  total_ventas NUMBER\n);', 
      xpValue: 150, 
      completed: false, 
      status: 'active' 
    },
    { id: 'e3_3', title: 'Funciones de Agregación (SUM, MAX, AVG)', description: '', xpValue: 100, completed: false, status: 'locked' },
  ],
};
