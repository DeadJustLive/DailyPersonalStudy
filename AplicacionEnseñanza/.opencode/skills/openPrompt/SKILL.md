---
name: openPrompt-Lang
description: |
  Use ONLY when working with openPrompt-Lang annotations (@kind, @contract, @props, @limit, @use, @compose, @deps, @platform, @scope, @state, @forbidden, @pattern, @test, @meta, @learn-error, @goodPractice, @badPractice) or when running openprompt-lang CLI commands (validate, init, scaffold, teach, context, extract, integrate, qa-gen, ai-gen, suggest, wizard, figma, component, lang, mcp).
---

# openPrompt-Lang Framework

## Overview
openPrompt-Lang is an annotation-based framework for AI-assisted development.

## Language Module
**react** — react
**Templates:** 9
**Learned errors:** 9

## MCP Tools (available via Opencode)
- **`analyze_project`** — FIRST tool on any unknown project. Returns config, file counts, annotation stats.
- **`validate`** — PRE-COMMIT CHECK. Scan project for annotation errors.
- **`lint_file`** — Debug a single file's annotations in detail.
- **`parse_code`** — Validate annotation syntax inline during code generation.
- **`context`** — Extract project structure with config summary.
- **`search_templates`** — Find templates by keyword.
- **`teach_template`** — Learn from a template (lesson, practices, code).
- **`generate_tests`** — Generate regression tests from @learn-error annotations.
- **`scaffold_project`** — Create project folder structure.

## Default Workflow
```
1. analyze_project → 2. validate → 3. lint_file → 4. fix + @learn-error → 5. generate_tests → 6. validate
```

## CLI Commands
- `npx openprompt-lang validate [--fix]` — Validate project structure and annotations
- `npx openprompt-lang teach <template-id>` — Learn from a template
- `npx openprompt-lang qa-gen` — Generate tests from learned errors
- `npx openprompt-lang lang search <query>` — Search templates
- `npx openprompt-lang extract <dir>` — Extract reusable components as templates
- `npx openprompt-lang context --output contexto.md` — Extract project context for AI

## Annotation Syntax
```typescript
// @use(kind, contract, limit, deps)
// @kind(hook)
// @limit(lines: 80)
// @contract(in: X -> out: Y @error: Z)
```

## @learn-error Format
```typescript
// @learn-error id=BUTTON-001 input='...' expected=200 actual=500 fix='...' category=validation
```
