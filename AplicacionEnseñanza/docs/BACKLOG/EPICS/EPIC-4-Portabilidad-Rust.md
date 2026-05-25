# ÉPICA 4: Portabilidad y Backend Híbrido (Rust/Tauri)

## Descripción
Empaquetar la aplicación web como una App Móvil/Escritorio con Tauri, usando Rust para gestionar modelos locales pesados, el almacenamiento de la bóveda en sistema de archivos real y permitir la conexión y el progreso sin necesidad de internet.

## Objetivos
1. Portabilidad total (Write once, run everywhere) como aplicación de escritorio nativa o móvil.
2. Delegar la persistencia pesada (Bóveda y Logs de IA) al disco duro vía Rust.
3. Permitir que la IA local se ejecute sin bloqueos en el hilo principal del navegador.
4. **Motor de Embeddings y Tool Calling**: Desarrollar un sistema en Rust que permita a la IA principal (Llama 3) ejecutar "comandos internos" para buscar contexto. Rust usará un modelo ligero (ej. Llama 2.5 / Nomic) para vectorizar la bóveda y devolver el fragmento de conocimiento exacto.

## Sprints Relacionados
- SPRINT-6: Adaptación a Rust/Tauri

## Tickets
- [TICKET-6.1] Inicialización de Proyecto Tauri
- [TICKET-6.2] Puente de Logger (Frontend -> Rust)
- [TICKET-6.3] Gestión de Bóveda Nativa
- [TICKET-6.4] Motor Vectorial y Tool Calling (Embeddings en Rust)
