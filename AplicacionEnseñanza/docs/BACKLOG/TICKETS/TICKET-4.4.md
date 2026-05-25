# TICKET-4.4: Exportación del Vault

## Descripción
Para que la base de conocimiento local y los aprendizajes del usuario sean portátiles, necesitamos una función de exportación del Vault.

## Criterios de Aceptación
1. Añadir botón "Exportar Bóveda Local" en la sección de Ajustes.
2. Al pulsar, generar un archivo `vault-export.zip` (o similar) que contenga:
   - Todo el contenido del estado `vaultDocuments`.
   - Los **archivos `.md` de contexto y resúmenes** generados por la IA.
3. Disparar la descarga automática del archivo usando la API nativa de Tauri o `Blob` del navegador.

## Estado
- **Status**: Completado ✅
