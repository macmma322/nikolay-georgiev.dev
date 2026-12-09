# AGENTS.md — Portfolio Engineering Policy

Canonical, provider-neutral engineering policy for `macmma322/nikolay-georgiev.dev`.
`CLAUDE.md` and `GEMINI.md` are thin native entrypoints that delegate to this file.

## 1. Scope and precedence

This repository adopts the MIT Engineering Blueprint (`https://github.com/macmma322/engineering-blueprint`),
pinned in `scripts/blueprint-mirror.json` and mirrored verbatim in `blueprint/`.

Use the [Engineering Blueprint v2.0.0 guide](https://github.com/macmma322/engineering-blueprint/tree/v2.0.0)
for project knowledge and capability selection. The portfolio profile starts with bounded local
retrieval for the exact checkout, then uses Astro, accessibility, browser and SEO checks for the
affected routes. Keep generated graphs outside this repository. Select Sculta and Blender only
for scoped asset work with provenance and the project's existing creative-tool approval rules.

When rules overlap, stronger repository-specific sources take precedence in this order:

1. Host/platform controls and explicit current owner authorization.
2. Repository invariants and product/design contracts:
   - `PRODUCT.md` — factual honesty, evidence-backed claims, KObait hardware/sensor non-disclosure
     (no sensor or module names/parts lists anywhere, including credits, diagrams, and 3D views),
     Setup non-sponsorship and unverified-hardware caveats, CV truthfulness, and privacy rules.
   - `DESIGN.md` — "datasheet · drafting plate · bench instrument" visual system, OKLCH graphite
     tokens, single `--signal` red, one accent per element, font roles, responsive layout matrix
     (360–2560 px), strict CSP (zero inline `style` attributes or `<style set:html>`), and
     reduced-motion behavior.
   - `docs/contact-flow.md` — `mail-agent/` deterministic guardrails, allowlists, validation,
     durable rate limits, send cap, and rollout stages.
   - `docs/i18n-glossary.md` and `docs/browser-support.md` — bilingual terminology and browser matrix.
3. This file (`AGENTS.md`).
4. Generic defaults in `blueprint/CLAUDE.md` and optional profiles in `blueprint/PROFILES.md`.

Public repository hygiene: never commit `.env*`, `.env.secrets`, private workstation inventories,
personal machine paths, internal hostnames, private repository URLs, phone numbers outside
`/contact`, client/student data, or private `mail-agent/` state.

## 2. Project facts and architecture

- **Project:** `nikolay-georgiev.dev` — bilingual (EN/BG) engineering portfolio, interactive
  setup/living-world views, self-building CV, public blueprint mirror, and AI-assisted mail agent.
- **Stack:** Astro 7 (static HTML-first, no client UI framework), TypeScript (`strictest`),
  Node.js `>=22.12.0`, npm (never Yarn or pnpm), Three.js (lazy-loaded on `/setup` only),
  `pdf-lib` (EN/BG Portfolio and ATS CVs built statically and in browser), Playwright +
  `@axe-core/playwright`, Prettier (`prettier-plugin-astro`), Caddy (`Dockerfile`, `railway.json`),
  and `mail-agent/` (separate Node service on Railway with durable volume state).
- **Languages:** English at `/`, Bulgarian at `/bg`. Interface copy lives in `src/i18n/ui/*.ts`
  as typed `{ en, bg }` pairs; Bulgarian case studies mirror English list shapes.
- **Integration branch:** `main`. Never develop directly on `main`.
- **Never touch unless explicitly scoped:** `dist/`, `.astro/`, generated `public/*.pdf`,
  `.env*` / `.env.secrets`, `blueprint/` (except via reviewed upstream sync), and any other
  session's branch or worktree.

## 3. Verified commands and quality gates

Run the cheapest sufficient check first, then widen based on risk:

| Purpose                | Command                                                                      |
| ---------------------- | ---------------------------------------------------------------------------- |
| Dev / preview server   | `npm run dev` (4321) · `npm run preview` (4340; see `.claude/launch.json`)   |
| Formatting             | `npm run format:check` (`npm run format` to apply)                           |
| Typecheck              | `npm run typecheck` (`astro check && tsc --noEmit`)                          |
| Bilingual integrity    | `npm run check:i18n`                                                         |
| Blueprint mirror check | `npm run check:blueprint`                                                    |
| Mail-agent tests       | `npm run test:agent`                                                         |
| Build + dist audit     | `npm run build` (`check:i18n && astro build && node scripts/audit-dist.mjs`) |
| E2E, a11y, layout      | `npm run test:e2e` (runs against production `dist/`)                         |
| Open Graph cards       | `npm run og` (when project name, kicker, status, or plate changes)           |
| CV PDF inspection      | `npm run cv:inspect`                                                         |

CI (`.github/workflows/ci.yml`) runs `format:check`, `typecheck`, `check:blueprint`, `test:agent`,
`build`, Chromium Playwright (`desktop`, `mobile`, `tablet`, `android-tablet`), and cross-engine
smoke/nav (`firefox`, `webkit`, `iphone`, `ipad`).

## 4. Design, accessibility, and performance budgets

- **Accessibility:** WCAG AA contrast (`tests/e2e/a11y.spec.ts` with axe-core), keyboard
  operability, visible focus, meaningful labels, and deliberate `prefers-reduced-motion` support.
- **Strict CSP:** Astro hashes scripts and styles; no inline `style="..."` attributes and no
  generated `<style set:html>` blocks.
- **Responsive layout:** verify across desktop, tablet, and phone widths (320–2560 px).
  `tests/e2e/perf-and-layout.spec.ts` enforces floating vinyl-dock safe areas and zero obscured
  footer controls at 320–1920 px.
- **Assets and bundles:** OG cards must be `1200x630`, `<= 300 KB`, content-hashed, and referenced
  (`scripts/audit-dist.mjs`). Keep HTML-first delivery with Three.js isolated to `/setup`
  (`chunkSizeWarningLimit: 700` in `astro.config.mjs`).
- **UI verification gate:** any visual or interaction change must be verified in a browser against
  the production build (`dist/`) at desktop and mobile widths, with reduced motion checked and
  zero console errors.

## 5. Lifecycle, task ownership, and parallel worktrees

- **Risk-scaled workflow:**
  - **T0** (mechanical, fully specified): execute directly and verify.
  - **T1–T2** (bounded multi-file work): short inline plan, targeted + relevant full checks.
  - **T3–T4** (architecture, security, `mail-agent/` guardrails, CSP, cross-service, multi-cause
    bugs): written plan with alternatives and failure modes before implementation, plus independent
    review.
- **Evidence hierarchy:** source code and tests > git history/branch reachability > CI/runtime
  evidence > maintained docs (`PRODUCT.md`, `DESIGN.md`, `docs/`) > older plans. Keep compiled,
  unit-tested, E2E-tested, observed, integrated, and deployed distinct.
- **Simplicity:** smallest maintainable change, fix root causes, avoid speculative abstractions
  and drive-by refactors, and never weaken tests to make them pass.
- **New / adopt / resume / closeout:**
  1. **Before editing:** run `git fetch origin`, check the actual `origin/main` SHA, inspect open
     PRs, `git worktree list`, local dirty state, and the latest handoff in `docs/handoffs/`.
     Never assume a previously reported SHA is current.
  2. **Branch and worktree isolation:** cut a dedicated branch (`<type>/<domain>-<intent>`) in its
     own worktree (e.g., `../<repo>-wt/<slug>`) from `origin/main`. Never switch branches, reset, or
     clean a checkout owned by another session.
  3. **Atomic task ownership:** claim a bounded scope and disjoint file paths before editing; check
     open PR diffs and active handoffs for overlapping files. Release ownership explicitly in the
     closeout handoff.
  4. **Agent coordination and routing:** default to zero subagents for bounded tasks. When
     delegating, use the cheapest capable subscription model (no silent paid API fallback), keep
     authoring and independent review separate (never self-approve), and keep one integration
     writer.

## 6. Enforcement vs guidance

Do not claim Markdown enforces permissions or limits:

- **Host / platform enforced:** provider sandboxes and approval prompts, GitHub branch/workflow
  permissions (`contents: read` in CI), Railway deployment triggers, Caddy security headers, and
  Astro CSP hashes.
- **Executable repository checks:** `npm run format:check`, `npm run typecheck`,
  `npm run check:i18n`, `npm run check:blueprint`, `npm run test:agent`, `npm run build`
  (`scripts/audit-dist.mjs` secret/path/SEO/a11y/link/OG audit), `npm run test:e2e`, and local
  `gitleaks` scans when available.
- **Guidance only:** `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `PRODUCT.md`, `DESIGN.md`, and
  `blueprint/*.md`. They guide agents and reviewers; they do not isolate filesystems, enforce
  permissions, install tools, grant model access, or authorize spending.

## 7. Security, approval boundaries, and blueprint mirror

- **Explicit owner approval required before:**
  - Production deployment — including merging a PR to `main` whenever `main` deploys the live
    portfolio on Railway.
  - Railway, DNS, Caddy production, or `mail-agent/` secret/environment changes.
  - Editing global provider settings or installing unreviewed packages, skills, plugins, or MCPs.
  - Deleting branches, worktrees, or substantial local files; force-pushing or rewriting history.
  - Introducing separately billed API usage or paid credits.
- **Public blueprint mirror (`blueprint/`):** `https://github.com/macmma322/engineering-blueprint`
  is authoritative. Keep `blueprint/` strictly synchronized from a reviewed upstream commit via
  `node scripts/blueprint-mirror.mjs --sync --source <local-clone>` and verified via
  `npm run check:blueprint` (no mutable runtime fetches). Preserve MIT license notices, quick-start
  command parity with `blueprint/README.md`, and byte-identical `/open-source/CLAUDE.md` and
  `/open-source/LICENSE.txt` routes.
- **Pre-push privacy gate:** inspect `git diff`, run `npm run build` (`audit-dist.mjs`), and run a
  local secret scan (`gitleaks`) when installed.

## 8. Closeout, handoffs, and learning

- Scale closeout reports to risk: outcome, model/route where known, branch/commit/PR, exact
  commands run and results, browser/visual evidence for UI changes, skipped or unverified items
  (including unavailable or unauthenticated providers), risks, approval-gated actions withheld,
  task-ownership release, and next actions.
- Store sanitized cross-session handoffs in `docs/handoffs/` (no secrets, credentials, or private
  workstation paths).
- After substantial implementation, provide a concise explanation of key changes and trade-offs,
  with an optional deeper walkthrough when helpful, without blocking delivery.
