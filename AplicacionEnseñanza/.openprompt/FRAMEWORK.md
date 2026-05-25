# openPrompt-Lang — Manual Operativo para IA

> **REGLA SUPREMA:** Solo puedes usar lo que está explícitamente documentado en este archivo.
> Si un comando, anotación, patrón o componente NO está listado aquí, NO lo inventes.
> Ante duda, usa: `npx openPrompt-Lang validate`

---


## 1. Anotaciones Disponibles

| Tag | Categoría | Descripción |
|-----|-----------|-------------|
| `@use()` | Declaración | Tags usados en el archivo (al inicio). Wildcard: `@use(*)` |
| `@kind()` | Clasificación | Tipo de módulo (ver valores en sección 2) |
| `@contract()` | Tipos | Contrato in/out: `@contract(in: Type -> out: Type @error: ErrType)` |
| `@props()` | Tipos | Props de componente: `@props({ key: type, opt?: type })` |
| `@state()` | Tipos | Variables de estado. Valor especial: `error` |
| `@limit()` | Restricción | Límite de líneas: `@limit(lines: N)` |
| `@forbidden()` | Restricción | Patrones prohibidos |
| `@compose()` | Arquitectura | Sub-componentes que compone |
| `@deps()` | Arquitectura | Dependencias: `@deps(zustand, @supabase/supabase-js)` |
| `@platform()` | Arquitectura | Plataformas: `web`, `mobile`, `desktop` |
| `@scope()` | Arquitectura | Módulo del archivo. Soporta `breaking: true` |
| `@pattern()` | Arquitectura | Patrón de diseño (ver sección 5) |
| `@test()` | Calidad | Metadata de tests: `@test(coverage: 80)` |
| `@learn-error` | Calidad | Error aprendido: `@learn-error id=ID fix='...'` |
| `@scar` | Calidad | Cicatriz de Guerra |
| `@goodPractice()` | Documentación | Buena práctica |
| `@badPractice()` | Documentación | Anti-patrón |
| `@teachMe` | Documentación | Archivo es template de enseñanza |
| `@meta()` | Documentación | Metadatos generales |

## 2. @kind — Valores Permitidos

| Valor | Línea máx | Obligatorio | Prohibido |
|-------|-----------|-------------|-----------|
| `hook` | 80 | `@contract` (recomendado) | `@props` |
| `component` | 120 | `@props` (recomendado) | `@contract` |
| `page` | 200 | `@compose` (recomendado) | — |
| `service` | 150 | `@contract` (requerido) | — |
| `store` | 100 | `@deps` (recomendado) | — |
| `layout` | 150 | — | — |
| `util` | — | — | — |
| `type` | — | — | `@limit` |
| `feature` | — | — | — |

> **Cualquier otro valor en `@kind` es un ERROR.**

## 3. @contract — Formato

```
@contract(in: InputType -> out: OutputType @error: ErrorType)
```

- `in:` tipos de entrada | `->` separador | `out:` tipos de salida | `@error:` tipos de error (opcional)
- Usar `any` genera un WARNING: especificar tipos concretos.

## 4. @limit — Valores por Defecto

| kind | Líneas |
|------|--------|
| hook | 80 |
| component | 120 |
| page | 200 |
| service | 150 |
| store | 100 |
| layout | 150 |

## 5. @pattern — Valores Permitidos

| Valor | Descripción |
|-------|-------------|
| `compound` | Compound component |
| `composition` | Composición sobre herencia |
| `generic` | Genérico/reutilizable |
| `render-prop` | Render prop |
| `provider` | Provider pattern |
| `singleton` | Singleton |

> `@pattern(inheritance)` genera WARNING sugiriendo `composition`.

## 6. @platform — Restricciones

| Plataforma | Incompatible con deps |
|-----------|----------------------|
| `web` | `@capacitor/*`, `@tauri-apps/*` |
| `mobile` | `@tauri-apps/*` |
| `desktop` | `@capacitor/*` |

## 7. Comandos OPL (Enciclopedia de Conocimiento)

Comandos disponibles desde `bin/cli.js` o `npm run opl` o `node bin/cli.js`:

```
opl                              # Pantalla de bienvenida "puerta de entrada"
opl help                         # Misma pantalla de bienvenida
opl tutorial                     # Recorrido guiado interactivo (7 min)
opl index [path]                 # Navegar conocimiento por niveles
opl read <dominio>/<id>          # Leer contenido específico (--chapter n --full)
opl search <query>               # Búsqueda híbrida
opl system [name]                # Explorar sistemas de conocimiento
opl graph [concept]              # Grafo de relaciones
opl assess [path]                # Evaluar PRA 0-100
opl assess --verbose             # 7 dimensiones × 28 criterios
opl assess --save                # Guardar reporte JSON
opl init --knowledge             # Configurar biblioteca personal
opl session doc/close/diff       # Gestión de sesiones
opl doc flow/framework           # Generar documentación
opl upgrade                      # Migrar configuración
opl contract list                # Listar contratos abstractos
opl contract show <id>           # Mostrar detalle de contrato
opl contract search <query>      # Buscar contratos
```

## 8. Production Readiness Assessment (PRA)

Framework de medición de readiness para producción:

| Concepto | Detalle |
|----------|--------|
| **7 dimensiones** | Funcionalidad (25%), Calidad (20%), Seguridad (15%), Resiliencia (10%), Observabilidad (10%), Compliance (10%), Despliegue (10%) |
| **28 criterios** | Scoring 0-100 por criterio con suma ponderada |
| **Rangos** | 💀 Pre-Alfa (0-20), 🔴 Alfa (21-40), 🟡 Beta (41-60), 🟢 RC (61-80), 🔵 Prod-Ready (81-95), 🟣 Hardened (96-100) |
| **Zero-tolerance** | F5 (transacciones atómicas), S2 (deny-by-default), S4 (no hardcoded secrets) |
| **IA ceiling** | 78 solo código / 85 con config / 90 con guías deploy |

Uso: `opl assess [path] [--verbose] [--save]`

## 9. Comandos CLI

### Inicialización y Setup
```
npx openPrompt-Lang init [--name N] [--stack react,typescript,vite,tailwind] [--preset N] [--existing]
npx openPrompt-Lang wizard
npx openPrompt-Lang local-setup [--dry-run]
npx openPrompt-Lang integrate [--all] [--from DIR] [--to DIR] [--migrate]
```

### Validación y Contexto
```
npx openPrompt-Lang validate [--fix] [--work-context]
npx openPrompt-Lang context [--output archivo] [--scope modulo] [--no-ai] [--mode raw|index|full]
npx openPrompt-Lang analyze [sourceDir]
```

### Componentes y Lenguaje
```
npx openPrompt-Lang component list [--style S] [--tech T] [--validated]
npx openPrompt-Lang component add NOMBRE [--template] [--lang L] [--variants V]
npx openPrompt-Lang lang list
npx openPrompt-Lang lang index LANG [--category C]
npx openPrompt-Lang lang search QUERY [--lang L]
npx openPrompt-Lang teach TEMPLATE_ID [--lang L] [--code] [--force]
```

### Conocimiento (Knowledge)
```
npx openPrompt-Lang knowledge init
npx openPrompt-Lang knowledge ingest ARCHIVO [--ocr] [--auto-ocr] [--force]
npx openPrompt-Lang knowledge list
npx openPrompt-Lang knowledge status [ID]
npx openPrompt-Lang knowledge sync [--all]
npx openPrompt-Lang knowledge to-learning [--pdf ID] [--force]
npx openPrompt-Lang knowledge rebuild
```

### Memoria Semántica (Learning)
```
npx openPrompt-Lang learning init
npx openPrompt-Lang learning search QUERY [--category C]
npx openPrompt-Lang learning add NOMBRE [--category C]
npx openPrompt-Lang learning map
npx openPrompt-Lang learning import-personal ARCHIVO
```

### Work Context
```
npx openPrompt-Lang work-context init
npx openPrompt-Lang work-context start "descripción"
npx openPrompt-Lang work-context log "mensaje"
npx openPrompt-Lang work-context plan new NOMBRE [--task "desc"]
npx openPrompt-Lang work-context plan check [NOMBRE]
npx openPrompt-Lang work-context close
npx openPrompt-Lang work-context learn
npx openPrompt-Lang work-context report
```

### QA, Extracción y AI
```
npx openPrompt-Lang qa-gen [--lang L] [--source DIR] [--output DIR] [--dry-run] [--no-scan]
npx openPrompt-Lang extract [DIR] [--lang L] [--min-reuse N] [--learn] [--dry-run]
npx openPrompt-Lang ai-gen --description "desc" [--name N] [--lang L] [--provider P] [--validate]
npx openPrompt-Lang ai-providers
npx openPrompt-Lang suggest "descripción del proyecto"
npx openPrompt-Lang db-rules [--list] [--id ID] [--tag TAG]
npx openPrompt-Lang scaffold folders FRAMEWORK [--name N] [--force]
```

### MCP Server
```
npx openPrompt-Lang mcp
```

## 10. Herramientas MCP Disponibles

| Herramienta | Descripción | Parámetros |
|------------|-------------|------------|
| `validate` | Pre-commit: escanear anotaciones | `filePath?`, `dir?` |
| `lint_file` | Lint detallado de 1 archivo | `filePath` (req), `strict?` |
| `parse_code` | Validar sintaxis inline | `code` (req) |
| `context` | Extraer contexto del proyecto | `dir?`, `scope?` |
| `search_templates` | Buscar templates por keyword | `query` (req), `lang?` |
| `generate_tests` | Generar tests desde @learn-error | `sourceDir?`, `lang?`, `output?` |
| `teach_template` | Lección + código de template | `templateId` (req), `lang?`, `showCode?` |
| `analyze_blast_radius` | Análisis de impacto de cambios | `filePath` (req), `code` (req) |
| `ast_patch_mutate` | Aplicar parche seguro al AST | `filePath` (req), `edits` (req) |
| `execute_sandbox` | Validar cambios en aislamiento | `command` (req) |
| `analyze_project` | Auditoría del proyecto | `dir?` |
| `init_project` | Inicializar proyecto nuevo | `name?`, `dir?`, `stack?` |
| `component_list` | Listar componentes disponibles | `lang?` |
| `scaffold_project` | Scaffolding de proyecto | `framework` (req), `name?`, `force?` |
| `knowledge_search` | Buscar en base de conocimiento | `query` (req), `category?`, `bookId?`, `limit?` |
| `knowledge_list` | Listar libros disponibles | `category?` |
| `knowledge_read` | Leer capítulo/concepto completo | `bookId` (req), `chapterIndex?` |
| `knowledge_concept` | Expandir concepto semántico + grafo | `bookId` (req), `conceptSlug?` |
| `knowledge_domain` | Listar dominios o libros por dominio | `domain?` |
| `knowledge_playbook` | Leer playbook de dominio | `domain` (req) |
| `recall` | Búsqueda en memoria del proyecto | `query` (req), `domain?`, `all?` |
| `context_unified` | Búsqueda cruzada en 7 fuentes | `query` (req), `domain?` |
| `domain_status` | Mostrar dominio activo y patrones | — |
| `workflow_check` | Checklist de pasos completados | — |
| `work_context_plan` | Crear plan de trabajo | `task` (req), `domain?` |
| `work_context_start` | Iniciar sesión con tracking | `task` (req), `domain?` |
| `work_context_status` | Estado actual de la sesión | — |
| `work_context_close` | Cerrar sesión y registrar métricas | `summary` (req) |

## 11. Reglas Estrictas

- **NO** usar `any` en TypeScript
- **NO** superar límites de líneas sin refactorizar
- **NO** inventar colores base — el usuario elige la paleta
- **NO** inventar comandos que no estén en este documento
- **NO** inventar anotaciones que no estén en la sección 1
- **NO** inventar valores de `@kind` que no estén en la sección 2
- **SIEMPRE** usar @scar para documentar errores pasados con detección activa
- **SIEMPRE** revisar @scar vinculados en contratos abstractos antes de implementar
- **SIEMPRE** declarar `@use()` al inicio de archivos anotados
- **SIEMPRE** ejecutar `npx openPrompt-Lang validate` antes de cada commit
- **TRIDENTE TÁCTICO**: Toda mutación de código debe seguir el ciclo `analyze_blast_radius` → `ast_patch_mutate` → `execute_sandbox`. NUNCA mutar a ciegas.
- **PRA zero-tolerance**: F5, S2, S4
- **Sistemas de conocimiento**: usar `opl system` antes de implementar features complejas
- Preferir `export function Name() {}` sobre arrow functions para componentes
- Preferir Named Exports sobre Default Exports
- Dark mode por defecto
- Componentes según patrón shadcn/ui (cva + cn())

## 12. Base de Conocimiento Empaquetada

La IA dispone de **36 fuentes de conocimiento** organizadas en 13 dominios (incluyendo 2 proyectos reales extraídos).

El conocimiento se agrupa en **sistemas** — conjuntos de fuentes que se necesitan juntas para construir algo real.
Explorar: `opl system list` para ver los 10 sistemas disponibles.

### Dominios

| Dominio | Descripción | Libros |
|---------|-------------|--------|
| payments | Integración de pagos y checkout | 0/1 |
| mobile-pwa | Apps móviles y Progressive Web Apps | 0/1 |
| systems | Sistemas, rendimiento y seguridad con Rust | 0/2 |
| qa | QA, testing y metodologías ágiles | 0/4 |
| frontend | Desarrollo frontend y frameworks UI | 0/9 |
| backend | Desarrollo backend y APIs | 0/1 |
| accessibility | Accesibilidad web y estándares WCAG | 0/4 |
| algorithms | Algoritmos y estructuras de datos | 0/4 |
| fundamentals | Fundamentos de programación y lenguajes | 0/8 |
| architecture | Arquitectura de software y patrones de diseño transversales | 0/5 |
| typescript | TypeScript: sistema de tipos, patrones, React+TS, tooling | 0/0 |
| saas | Patrones SaaS: licenciamiento, monetización, multi-tenant, soft-lock, POS | 0/1 |
| restaurant | Dominio gastronómico: POS, KDS, delivery, inventario, microservicios | 0/1 |

### Catálogo de Libros

| ID | Título | Págs | Caps | Método | Activo |
|----|--------|------|------|--------|--------|
| 2-3-2-guia-tecnica-accesibilidad-web-en-chile | Septiembre 2022 | 108 | 2 | native |  |
| 2-3-5-gu-a-para-el-desarrollo-de-sitios-web | Guía para Desarrollo de Sitios Web - Versión 2 - Gobierno de | 122 | 76 | native |  |
| 2-3-6-guia-desarrollo-software-v2-0 | 2.3.6 Guia Desarrollo Software v2.0 | 33 | 56 | native |  |
| 2-3-7-tips-on-designing-for-web-accessibility | 4/2/2018 Tips on Designing for Web Accessibility • Tips for  | 13 | 10 | native |  |
| 2-4-2-guia-de-desarrollo-software-servicios-publicos | 2.4.2 Guia de Desarrollo Software Servicios Publicos | 33 | 56 | native |  |
| algoritmos-pseudocodigo-ordinogramas | algoritmos-pseudocodigo-ordinogramas | 180 | 59 | native |  |
| apuntes-estructuras-datos-algoritmos | apuntes-estructuras-datos-algoritmos | 267 | 259 | native |  |
| bases-conceptuales-programacion | bases-conceptuales-programacion | 312 | 525 | native |  |
| bases-datos-diseno-introduccion | Jordi Casas Roma | 22 | 5 | native |  |
| capacitorjs-docs | CapacitorJS — Documentación Oficial | 100 | 64 | web |  |
| css3-javascript-avanzado | css3-javascript-avanzado | 86 | 28 | native |  |
| estructuras-de-datos | estructuras-de-datos | 64 | 183 | native |  |
| flowbite-react | Flowbite React - Componentes UI | 30 | 30 | web |  |
| fundamentos-programacion | fundamentos-programacion | 568 | 1 | native |  |
| guia-scrum-european | guia-scrum-european | 21 | 39 | native |  |
| introduccion-poo | introduccion-poo | 44 | 6 | native |  |
| javascript-asincronismo | javascript-asincronismo | 40 | 16 | native |  |
| javascript-elocuente-cuarta-edicion | javascript-elocuente-cuarta-edicion | 445 | 71 | native |  |
| javascript-uoc | javascript-uoc | 48 | 9 | native |  |
| jquery-fundamentos | jquery-fundamentos | 107 | 44 | native |  |
| logica-de-programacion | logica-de-programacion | 450 | 185 | native |  |
| node-js-es | Capítulo 1: Empezando con Node.js 2 | 423 | 169 | native |  |
| problemas-y-algoritmos | problemas-y-algoritmos | 315 | 53 | native |  |
| python-aprende-sergio-delgado-quintero | Aprende Python | 516 | 89 | native |  |
| qwik-libro-espanol | Qwik Framework - Libro en Español | 35 | 35 | web |  |
| react-aprendiz-maestro | react-aprendiz-maestro | 226 | 230 | native |  |
| react-redux-libro-espanol | Desarrollo de Apps Web con React.js y Redux.js | 30 | 30 | web |  |
| react-stackoverflow-docs | react-stackoverflow-docs | 139 | 75 | native |  |
| rust-aprendizaje | Capítulo 1: Empezando con Rust 2 | 188 | 78 | native |  |
| rust-libro-espanol | El Lenguaje de Programación Rust (Libro Oficial en Español) | 285 | 185 | web |  |
| scrum-y-xp-desde-las-trincheras | scrum-y-xp-desde-las-trincheras | 122 | 185 | native |  |
| typescript-introduccion-adictos-trabajo | typescript-introduccion-adictos-trabajo | 9 | 7 | native |  |
| flow-api-docs | Flow API — Documentación de Integración de Pagos | 49 | 45 | web |  |
| 97-cosas-que-todo-programador-deberia-saber | 97 Cosas Que Todo Programador Debería Saber | 186 | 120 | native |  |
| proyecto-microservicios-restaurant-springboot | Proyecto Real: Microservicios Restaurant Spring Boot | 280 | 12 | analysis |  |
| proyecto-saas-distribuidora-retamal | Proyecto Real: SaaS Distribuidora Retamal | 260 | 12 | analysis |  |

### Playbooks Disponibles

| Dominio | Playbook |
|---------|----------|
| payments | flow-integration |
| mobile-pwa | capacitor-setup |
| systems | rust-ownership |
| qa | scrum-workflow |
| frontend | frontend-react |
| backend | backend-nodejs |
| accessibility | accessibility-wcag |
| algorithms | algorithms-patterns |
| fundamentals | fundamentals-programs |
| architecture | spa-auth-flow, api-rest-design, db-schema-design, microservice-architecture |
| typescript | — |
| saas | — |
| restaurant | — |

### Sistemas de Conocimiento

| Sistema | Capas | Fuentes |
|---------|-------|---------|
| react-fullstack-app | frontend, backend, auth, db, deploy | 7+ |
| sistema-pagos-chile | api, webhook, compliance, seguridad | 6+ |
| microservicios-spring | gateway, svc, config, db, monitor | 8+ |
| app-movil-offline | mobile, sync, storage, ui, push | 6+ |
| sistema-restaurant-pos | pos, inventory, kitchen, payments, reports | 8+ |
| api-rest-robusta | validation, errors, auth, cache, docs | 6+ |
| accesibilidad-wcag-chile | wcag, testing, legal, design | 5+ |
| typescript-avanzado | types, generics, patterns, tooling | 5+ |
| microservicios-multi-lenguaje | gateway, java, node, python, monitor | 7+ |
| saas-pos-chileno | saas, multitenant, pos, billing, compliance | 7+ |

### Contratos Abstractos

IR de componentes que separa **Contrato (esencia)** de **Sintaxis (framework)**:

```
Componente Real = Contrato Abstracto + Adapter Sintáctico
```

| Comando | Descripción |
|---------|-------------|
| `opl contract list` | Listar todos los contratos |
| `opl contract show <id>` | Ver detalle + adapters + @scar |
| `opl contract search <query>` | Buscar por nombre/tags |

Los contratos se almacenan en `knowledge-repo/abstract-contracts/` con schema en `contracts-schema.json`.

### Cicatrices de Guerra (@scar)

Anotación para **conocimiento negativo**:

```typescript
// @scar(
//   id: 'modal-scroll-lock',
//   symptom: 'Modales anidados rompen scroll del body',
//   cause: 'Estado local aislado para bloqueo de scroll',
//   fix: 'hook de layout centralizado (useLayoutScrollLock)',
//   detect: 'overflow === "hidden" && !useLayoutScrollLock',
//   severity: 'blocker'
// )
```

Campos: `id` (req), `symptom` (req), `cause` (req), `fix` (req), `detect` (opcional, regex), `severity` (opcional).

### Pipeline Auto-curativo

El paso [4/5] de validate ejecuta un loop de auto-corrección:

```
1. Ejecutar lint / syntaxcheck / format-check
2. Si falla → ejecutar lint:fix / format:fix
3. Reintentar hasta 3 veces
4. Si persiste → registrar @learn-error automático
```

Configurable en `prompt-lang.json` → `pipeline.autoheal`

### Módulos de Lenguaje Disponibles

| Módulo | Versión | Templates | Errores | Extensiones |
|--------|---------|-----------|---------|-------------|
| Spring Boot (Java) | 1.0.0 | 8 | 0 | 5 |
| Node.js + Express (TypeScript) | 1.0.0 | 12 | 0 | 5 |
| OpenPrompt Core Knowledge | 1.0.0 | 3 | 3 | 0 |
| React + TypeScript (Vite) | 1.1.0 | 9 | 9 | 8 |
| Vue 3 + Nuxt | 1.0.0 | 12 | 0 | 3 |

## 13. Consulta de Conocimiento

### Desde CLI
```
npx openPrompt-Lang knowledge search "ownership rust"
npx openPrompt-Lang knowledge list
npx openPrompt-Lang knowledge status <bookId>
```

### Desde MCP
```
knowledge_search  → { query, category?, bookId?, limit? }
knowledge_list    → { category? }
knowledge_read    → { bookId, chapterIndex? }
knowledge_concept → { bookId, conceptSlug? }
```

### Flujo Recomendado
1. `knowledge_list` → descubrir qué libros hay
2. `knowledge_search("término")` → buscar en todo el conocimiento
3. `knowledge_read({ bookId, chapterIndex })` → leer contenido completo
4. `knowledge_concept({ bookId, conceptSlug })` → ver concepto y relacionados

## 14. Stack del Proyecto

- **Lenguaje:** react
- **Stack base:** react, typescript, vite, tailwind
- **Extensiones:** —
- **Perfil:** senior
- **Modo oscuro:** por defecto
- **Testing:** Vitest
- **Linting:** ESLint + Prettier
