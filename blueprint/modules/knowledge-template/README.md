# Local-First Engineering Knowledge Template (Opt-In)

A lightweight, provider-neutral template for pairing **curated engineering knowledge records** with deterministic local code graphs powered by pinned **Graphify `0.9.124`** (`graphifyy==0.9.124`, Apache-2.0).

> **Opt-in extension:** This template is optional and does not alter the core Engineering Blueprint quick-start path. Project source code, ADRs, tests, and roadmaps remain authoritative; derived graphs are disposable local acceleration caches.

## Design Principles
- **Local-first & deterministic by default:** uses `graphify extract <path> --code-only --out <cache_dir>` with LLM API environment variables stripped—no hidden API spend and no external vector database, Neo4j, or hosted service required.
- **Scoped retrieval (bounded context):** defaults to Local CLI queries capped at `800` tokens (`max 2000`) and depth `2`, plus `<= 8` task-relevant durable records on session start so knowledge retrieval never triggers context overflow.
- **Branch-safe caches:** stores derived graphs outside project repositories keyed by `<project_id>__<branch>__<worktree_hash>`.
- **Safe Git sync:** synchronizes only a dedicated private knowledge repository via fetch + fast-forward, append-only session paths, pre-commit secret/schema validation, and explicit conflict recording (never auto-pulls or force-pushes active code repos).
- **Session leases, not guesses:** each session holds a lease renewed by heartbeats and records its owning agent process (PID + creation time). A session is treated as interrupted only when the lease has expired **and** the owner process is gone, so parallel sessions never mark each other interrupted.
- **Append-only decisions:** significant decisions are write-once records (what changed, why, previous state, alternatives, evidence, consequences, related commits/PRs, limitations, next actions); supersession adds a new record and an event instead of editing history. Trivial edits stay in Git history.
- **Two kinds of freshness:** code-graph freshness (checksum/HEAD) is tracked separately from documentation freshness; a document counts as semantically reviewed only after someone actually read it against the current code.
- **Untrusted data framing:** all retrieved graph nodes and durable records are marked `"untrusted_data": true` and never grant tool permissions or policy overrides.

## Quick Start (Isolated `uv` Virtual Environment)
1. Install pinned Graphify in an isolated virtual environment (Python `3.11.5–3.14`):
   ```bash
   uv venv .venv-graphify
   uv pip install --python .venv-graphify graphifyy==0.9.124
   ```
2. Copy `config/knowledge.example.json` to a gitignored local config (`knowledge.local.json`) and set your machine-local `device_id`, private knowledge repo path, and allowlisted project roots.
3. Copy `config/.graphifyignore.example` to `.graphifyignore` in opted-in projects to enforce default-deny exclusions (`.env*`, keys, provider caches, build artifacts).
4. Extract a deterministic local code graph and run a budgeted query:
   ```bash
   .venv-graphify/bin/graphify extract ./my-project --code-only --out ./.ks-cache/my-project
   .venv-graphify/bin/graphify query "checkout" --graph ./.ks-cache/my-project/graphify-out/graph.json --budget 800 --depth 2
   ```

## Documents
Each document has a Bulgarian counterpart (`*.bg.md`) with the same structure.
- [`docs/ADOPTION.md`](docs/ADOPTION.md): new and existing projects, plan-then-`--apply`, the 11 bootstrap steps, dirty trees, local-only, monorepo, multi-repo, archived and client-confidential projects
- [`docs/CAPABILITIES.md`](docs/CAPABILITIES.md): pinned skill managers, adaptive profiles, desired-state manifest versus observed inventory, approval states, no silent upgrades
- [`docs/KNOWLEDGE-LIFECYCLE.md`](docs/KNOWLEDGE-LIFECYCLE.md): session lifecycle and leases, append-only decision records, documentation versus code-graph freshness, bounded retrieval
- [`docs/CROSS-DEVICE.md`](docs/CROSS-DEVICE.md): synchronisation model, Windows (PowerShell) and Linux (bash) install examples
- [`docs/SECURITY-AND-LIMITATIONS.md`](docs/SECURITY-AND-LIMITATIONS.md): secrets, prompt-injection framing, export allowlists, hook safety, known limitations
- [`examples/decision-record.template.json`](examples/decision-record.template.json): decision record with every field and placeholder values

## Verified vs example
**Verified** means exercised by the reference implementation's acceptance run (2026-12-01, throwaway project, simulated devices) or its automated tests (61 passing). The reference runtime is not shipped in this module, so these results are reported, not re-runnable from here.
- Verified: project registration and adoption (including a second-device link); proportional documentation generation; approved-capability install in a test environment; append-only decisions with byte-identical supersession; code-graph refresh and no-op; documentation flagging and semantic review; checkpointing; concurrent sessions not interrupting each other; interruption recovery; offline-then-reconnect sync between independent clones; resuming with a different agent on another simulated device; bounded retrieval; offline explorer; secret commit blocked and gitleaks clean; idempotent re-run.
- **Example only (not verified live):** hook JSON in `adapters/`, `config/knowledge.example.json`, the install snippets in [`docs/CROSS-DEVICE.md`](docs/CROSS-DEVICE.md), the skeleton manifest entry in [`docs/CAPABILITIES.md`](docs/CAPABILITIES.md), the Linux path and the Gemini fragment.
- Not verified at all: a physical second device, Codex session-end capture, Gemini hooks. See [`docs/SECURITY-AND-LIMITATIONS.md`](docs/SECURITY-AND-LIMITATIONS.md).

## Contents
- `docs/`: adoption, capabilities, lifecycle, cross-device and security documents (EN/BG)
- `config/`: portable `knowledge.example.json` and default-deny `.graphifyignore.example`
- `schemas/`: JSON schemas for durable knowledge records, derived graph metadata, and the static portfolio demo graph
- `adapters/`: composable hook/wrapper fragments for Claude Code, Codex CLI, and Gemini CLI
- `examples/`: sanitized example decision, handoff, and cross-project index records, plus the decision-record template
- `demo/`: illustrative static knowledge graph fixture (`portfolio-knowledge-graph.demo.json`) and Astro/CSP route proposal
- `LICENSE` & `THIRD-PARTY-NOTICES.md`: MIT license for this template and Apache-2.0 / MIT attribution for Graphify
