# CLAUDE.md — Claude Code Adapter

@AGENTS.md

## Claude Code notes

- Canonical repository policy lives in `AGENTS.md` (imported above). Stronger local rules in
  `PRODUCT.md`, `DESIGN.md`, and `docs/` take precedence over generic defaults.
- Local preview configurations are defined in `.claude/launch.json` (`astro-dev` on `4321`,
  `astro-preview` on `4340`).
- This file is guidance only: it does not grant tool permissions, bypass Claude Code's native
  sandbox or approval prompts, or modify global settings.
- Keep this adapter thin; update shared project rules in `AGENTS.md`. Keep any personal
  `CLAUDE.local.md` untracked (ignored by `.gitignore`).
