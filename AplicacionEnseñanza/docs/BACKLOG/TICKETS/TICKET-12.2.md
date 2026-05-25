# TICKET-12.2: Sistema de "Grimorios" (Conexión de múltiples materias)

## Descripción
La aplicación actualmente comienza sin base de conocimiento (tabula rasa). Sin embargo, necesitamos un mecanismo para importar o crear "Grimorios": bibliotecas consolidadas que agrupen temas relacionados (por ejemplo, Rust + Microservicios + SpringBoot) de modo que el Oráculo pueda interconectar conceptos y ofrecer una experiencia de enseñanza holística.

## Criterios de Aceptación
1. **Modelo de Datos de Grimorio:** Extender la estructura para que un `Grimorio` actúe como un "Tag" superior o un "Bundle" que engloba múltiples Cuadernos.
2. **Interconexión de Contextos:** Modificar la lógica de embeddings (TICKET-12.1) para que, al solicitar información, se pueda habilitar un modo "Lectura de Grimorio" que consulte las DBs vectoriales de todas las materias incluidas en el Grimorio de forma simultánea.
3. **Casos de Uso Multi-dominio:** Diseñar un prompt o estrategia de RAG que le indique a la IA explícitamente: *"Estás enseñando Microservicios, apóyate en los principios de Rust y Springboot presentes en el Grimorio"*.
4. **UI de Grimorios:** Una vista en la bóveda que permita agrupar materias existentes en un nuevo Grimorio.

## Estado
- **Status**: Por Iniciar ⏳
