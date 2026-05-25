# TICKET-4.3: CRUD de Conocimiento en Vault

## Descripción
El usuario necesita visualizar y gestionar qué documentos están alimentando su IA local.

## Criterios de Aceptación
1. Crear un estado en `SettingsContext` o `AIContext` llamado `vaultDocuments` (Array de `{id, name, type, isBaseKnowledge, dateAdded}`).
2. Listar los documentos en `SettingsView`.
3. Para los documentos donde `isBaseKnowledge === true`, ocultar o deshabilitar el botón de "Eliminar".
4. Permitir borrar los documentos inyectados por el usuario, actualizando la bóveda local.

## Estado
- **Status**: Completado ✅
