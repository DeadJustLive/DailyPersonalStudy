# TICKET-12.6: Flujo de Onboarding Extendido y Notificaciones de Hábitos

## Descripción
Para mejorar la retención de los usuarios y construir un hábito de estudio diario, se debe reestructurar el flujo inicial de la aplicación (Setup Wizard). En lugar de solo pedir la ruta de la Bóveda, el onboarding será una experiencia guiada donde el hechicero configurará su perfil completo y sus metas de estudio. Además, se implementará un sistema de notificaciones locales para recordarle estudiar.

## Criterios de Aceptación

### 1. Pantalla de Bienvenida
- Saludo inicial mostrando el logo de la aplicación animado de forma inmersiva.

### 2. Flujo de Configuración Inicial (Onboarding)
El asistente de configuración (`SetupWizard`) debe estructurarse en pasos consecutivos:
- **Paso 1: La Bóveda**: Definir la ubicación física de la bóveda de conocimiento (Ya existente).
- **Paso 2: Perfil del Hechicero**:
  - Nombre / Apodo.
  - Foto de Perfil (Avatar).
  - Edad.
  - Nivel actual de estudios (Dropdown selector: Principiante, Intermedio, Avanzado, Autodidacta, Universitario, etc.).
  - País.
  - Idioma (Fijado temporalmente solo a "Español").
- **Paso 3: Metas de Tiempo de Estudio**:
  - Selector de duración de sesión diaria: 10, 15, 20, 25, 30, 35 minutos o un valor "Personalizado".
- **Paso 4: Horario de Práctica (Recordatorios)**:
  - El usuario elige cuándo prefiere recibir el llamado al estudio:
    - Mañana (desde las 8:00 AM).
    - Medio Día (desde las 12:00 PM).
    - Tarde / Noche (desde las 8:00 PM).

### 3. Sistema de Notificaciones Motivacionales
- Integrar la API nativa de notificaciones (Tauri Notifications / Capacitor Local Notifications).
- Programar notificaciones diarias según el horario elegido en el Paso 4.
- Los mensajes de la notificación deben ser frases motivacionales y contextualizadas a la narrativa del juego (Ej. *"Tu maná cognitivo está al máximo. ¡Es hora de estudiar un poco de código hoy!"*).

## Estado
- **Status**: Por Iniciar ⏳
- **Impacto**: Afecta directamente a `SetupWizard.tsx`, `GameStateContext`, y requerirá permisos nativos del OS para notificaciones.
