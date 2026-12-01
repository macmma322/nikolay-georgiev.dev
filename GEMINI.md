# GEMINI.md — Gemini CLI Adapter

@./AGENTS.md

## Gemini CLI notes

- Canonical repository policy lives in `AGENTS.md` (imported above; read `AGENTS.md` directly if
  `@`-import is not active in your client). Stronger local rules in `PRODUCT.md`, `DESIGN.md`, and
  `docs/` take precedence over generic defaults.
- Use Gemini CLI's native authentication, sandbox, model routing, and tool permission controls. Do
  not introduce paid API fallback without explicit owner approval.
- This file is guidance only: it does not install extensions, configure MCP servers, or enforce
  filesystem or tool permissions.
- Keep this adapter thin; update shared project rules in `AGENTS.md`.
