# Changelog

Releases are Git tags. Entries before the `v2.0.0` tag carry the working labels
they had at the time; "v2.1" below is one of those labels, not a tag, and it is
older than `v2.0.0`. The next tag will be `v2.2.0`, so no label is used twice.

## Unreleased (proposed `v2.2.0`)

- Setup guide (EN/BG) now covers Claude Code, OpenAI Codex and Google Antigravity: where each agent looks, new and existing projects, personal defaults, adoption levels, how to check that the rules loaded, and how to undo it.
- One rules file for several agents: `AGENTS.md` holds the rules and `CLAUDE.md` imports it.
- `AGENTS.example.md` and `GEMINI.example.md` rewritten. Antigravity and Gemini CLI are treated as two products. Added `examples/antigravity-rule.example.md`.
- Added `catalogue/capabilities.json`, a reviewed record of 88 capabilities with status, license, review date and limits in English and Bulgarian. `CAPABILITIES.md` and `CAPABILITIES.bg.md` are now rendered from it with `scripts/render_capabilities.py`.
- `PROFILES.md`: a table of sections per kind of project, and short profiles for backend, commercial websites, games, systems, embedded and AI applications.
- `WORKFLOWS.md`: process scaled to risk, delegation between agents and a handoff template.
- Knowledge template: corrected the statement that Codex has no session hooks. It has them, and they run only after you trust them.
- The validator checks the catalogue and fails when the rendered tables are out of date.

## `v2.0.0` — 2026-12-09 (tag on `40ddc01`)

- Added the opt-in knowledge template: schemas, example records, adapters and EN/BG documents (PR #5).
- Documented Modern Web Guidance and made browser guidance on demand.
- Added local-first 3D asset guidance to the profiles, workflows and catalogue, and the `creative-toolchain-expansion` and `rtk-token-optimization` modules.
- Pinned the RTK hook examples to a reviewed absolute path and required hardened builds (PR #9).

## 2026-12-01 — Closeout reconciliation and automated checks

- Reconciled published release history after PR #1 (`e1ee204`) and PR #2 (`f78799f`) merged to `main`.
- Clarified the boundary between public reusable guidance, native provider configuration, optional external capabilities, verified automation, and private workstation recovery in `README.md`.
- Aligned `CAPABILITIES.bg.md` with exact pinned manager versions (`skills@1.9.1`, `skillfish@1.0.39`) and license notes (`MIT`, `AGPL-3.0`).
- Added a lightweight, zero-dependency validation script (`scripts/validate_blueprint.py`) and GitHub Actions workflow checking `MANIFEST.example.json`, local Markdown links, license presence, and secret/path leakage.

## v2.1 — Skill manager guide (PR #2, merged at `f78799f`)

- Added `MANAGERS.md` documenting Vercel Skills `1.9.1` and Skillfish `1.0.39`.
- Documented commit-pinned skill sources, project lockfiles, dry-run restore, and the unpinned convenience boundary.

## v2.0 — Provider-neutral blueprint (PR #1, merged at `e1ee204`)

- Added optional provider-neutral profiles (`PROFILES.md`) for architecture, design, UX, motion, security, lifecycle, and learning.
- Added generic new-project, adoption, resume, and closeout workflows (`WORKFLOWS.md`).
- Added thin example adapters for `AGENTS.example.md` and `GEMINI.example.md`.
- Added curated capability starting points (`CAPABILITIES.md`, `CAPABILITIES.bg.md`) and a sanitized capability manifest example (`MANIFEST.example.json`).
- Kept the portable `CLAUDE.md`, bilingual setup guides, MIT license, and portfolio links intact.
