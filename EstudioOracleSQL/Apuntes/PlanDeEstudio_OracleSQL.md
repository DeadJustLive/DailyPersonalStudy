# 📘 Plan de Estudio: Oracle SQL (Orientado a Lógica y Práctica)

**Metodología:** Cada sesión tiene una explicación conceptual muy breve y un desafío práctico inmediato. No avanzaremos al siguiente tema hasta que el código funcione y la lógica se comprenda.

## 🧠 Módulo 1: El Pensamiento Relacional (Dónde estamos)
* **Objetivo:** Dejar de pensar como se escribe SQL y empezar a pensar como lo ejecuta el motor de base de datos.
* **Temas:**
  - [x] Orden de ejecución vs. Orden de escritura.
  - [x] El proceso mental de los 5 pasos para cualquier consulta.

## 🏗️ Módulo 2: Uniones Complejas y Subconsultas
* **Objetivo:** Aprender a dividir problemas grandes en piezas pequeñas.
* **Temas:**
  - [ ] `INNER JOIN` vs `LEFT/RIGHT/FULL JOIN` (Visualizando conjuntos).
  - [ ] Subconsultas en el `WHERE` (Filtrado dependiente).
  - [ ] Subconsultas en el `FROM` (Tablas derivadas).

## 🚀 Módulo 3: Common Table Expressions (CTEs)
* **Objetivo:** Escribir código limpio y modular (la alternativa moderna a las subconsultas complejas).
* **Temas:**
  - [ ] Sintaxis de la cláusula `WITH`.
  - [ ] Múltiples CTEs en una sola consulta.

## 📊 Módulo 4: Agrupaciones Avanzadas y Condicionales
* **Objetivo:** Manipular datos a nivel analítico.
* **Temas:**
  - [ ] Diferencia real entre `WHERE` y `HAVING`.
  - [ ] La sentencia `CASE WHEN` (Lógica condicional dentro del `SELECT`).
  - [ ] Funciones de manejo de nulos: `NVL`, `COALESCE`.

## 🪟 Módulo 5: Funciones Analíticas (Window Functions)
* **Objetivo:** Nivel Senior. Reportes financieros y análisis de tendencias.
* **Temas:**
  - [ ] La cláusula `OVER()`.
  - [ ] `PARTITION BY` y `ORDER BY` dentro de ventanas.
  - [ ] Ranking: `ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`.
  - [ ] Desplazamientos: `LEAD()` y `LAG()`.
