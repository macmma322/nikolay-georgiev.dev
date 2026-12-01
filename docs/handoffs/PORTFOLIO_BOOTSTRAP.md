# PORTFOLIO_BOOTSTRAP Handoff (Phase 0)

Sanitized, public-safe handoff for adopting the Engineering Blueprint in
`macmma322/nikolay-georgiev.dev`. No secrets, local filesystem paths, workstation inventories,
unreleased provider telemetry, or private repository details are included.

## Revision and lineage

- **Target repository:** `https://github.com/macmma322/nikolay-georgiev.dev`
- **Base integration tip:** `origin/main` at `3c1352407ed19f187f3dea72359c203df7dd71db`
- **Scoped branch:** `chore/portfolio-engineering-blueprint-adoption`
- **Pinned upstream Blueprint:** `https://github.com/macmma322/engineering-blueprint` at
  `f78799f38fd8ffcaa68e0e3f88e7227571141d54` (MIT License)
- **Exact PR commit and PR number:** recorded in the PR metadata and operator closeout report
  (cannot be self-referenced inside the commit tree).

## Policy and native provider adapters installed

| File                  | Role                                                    | Enforcement status |
| --------------------- | ------------------------------------------------------- | ------------------ |
| `AGENTS.md`           | Canonical, provider-neutral project engineering policy  | Guidance only      |
| `CLAUDE.md`           | Thin Claude Code entrypoint (`@AGENTS.md`)              | Guidance only      |
| `GEMINI.md`           | Thin Gemini CLI entrypoint (`@./AGENTS.md`)             | Guidance only      |
| `.claude/launch.json` | Existing local dev/preview config (preserved unchanged) | Tool config        |

Stronger local repository contracts remain authoritative over generic blueprint defaults:
`PRODUCT.md`, `DESIGN.md`, `docs/contact-flow.md`, `docs/i18n-glossary.md`, and
`docs/browser-support.md`.

No global provider settings, unreviewed packages, or untested subagent role definitions were
installed.

## Public mirror baseline

- `blueprint/` is synchronized from `macmma322/engineering-blueprint` at
  `f78799f38fd8ffcaa68e0e3f88e7227571141d54` (15 MIT-licensed public files).
- `scripts/blueprint-mirror.json` pins upstream URL, full 40-char commit SHA, license, and
  per-file canonical LF SHA-256 digests.
- `scripts/blueprint-mirror.mjs` implements offline verification (`npm run check:blueprint`) and
  deterministic local-clone sync (`--sync --source <path>`), staging and validating required files
  (`CLAUDE.md`, `LICENSE`, `README.md`) in memory before modifying `blueprint/`, rejecting remote
  URLs, dirty checkouts, symlinks, and unknown flags (no mutable runtime fetches).
- `.prettierignore` excludes `blueprint/` and `.gitattributes` pins `blueprint/** text eol=lf` so
  upstream mirrored files remain byte-consistent across Windows and Linux CI.
- `.github/workflows/ci.yml` runs `npm run check:blueprint` alongside `format:check` and
  `typecheck`.
- `README.md` corrected the mirror maintenance direction (upstream public Blueprint is
  authoritative; portfolio `blueprint/` is a downstream mirror).
- Existing URLs (`/open-source`, `/bg/open-source`, `/open-source/blueprint`,
  `/bg/open-source/blueprint`, `/open-source/CLAUDE.md`, `/open-source/LICENSE.txt`), MIT notices,
  quick-start command parity, and byte-identical download contracts are preserved.
- Known upstream doc note for follow-up refresh: `blueprint/CHANGELOG.md` line 16 at upstream SHA
  `f78799f38fd8ffcaa68e0e3f88e7227571141d54` still says "This branch is published as a pull request
  for review and has not been merged." Mirrored verbatim because upstream is authoritative and
  unchanged in this phase.

## Verification summary

- `npm run check:blueprint` — passed (15/15 files verified against
  `f78799f38fd8ffcaa68e0e3f88e7227571141d54`; required files, MIT notice, and quick-start commands
  verified; negative checks confirmed remote URLs and invalid flag combinations exit non-zero).
- `npm run typecheck` (`astro check && tsc --noEmit`) — passed (0 errors, 0 warnings).
- `npm run test:agent` — passed (75/75 tests).
- `npm run build` (`check:i18n && astro build && node scripts/audit-dist.mjs`) — passed (38 i18n
  dictionaries + BG case studies OK; 34 pages built; 203 files audited; 0 leaks).
- Formatting — strict `prettier --check` passed on all added/modified Prettier-managed files;
  repo-wide `prettier --check --end-of-line auto .` passed.
- Playwright E2E — `tests/e2e/opensource.spec.ts` (30/30 on desktop + mobile),
  `tests/e2e/navigation.spec.ts` (14/14 desktop; 8 mobile-only skipped), and
  `tests/e2e/a11y.spec.ts` on `open-source` routes (8/8 WCAG 2.2 AA on desktop + mobile) passed
  against production `dist/`.
- Secret scan — local `gitleaks detect --no-git --redact` passed with 0 leaks.

## Native provider adapter smoke tests (read-only)

- **Claude Code:** passed read-only project-adapter smoke test (isolated to project settings and
  empty MCP config). Confirmed `CLAUDE.md` loaded and expanded `@AGENTS.md`, returning the
  integration branch (`main`), mirror check command (`npm run check:blueprint`), and Markdown
  non-enforcement boundary.
- **Codex CLI:** passed read-only ephemeral smoke test (`-s read-only --ephemeral`). Confirmed
  `AGENTS.md` loaded directly, returning `main`, `npm run check:blueprint`, and Markdown
  non-enforcement boundary.
- **Gemini CLI:** not verified live in this bootstrap environment (unauthenticated locally; no paid
  API fallback introduced). `GEMINI.md` thin delegation was verified statically.

## Open PRs and conflict check (as of 2026-12-01)

| PR    | Branch                     | Overlap with this PR                                                           |
| ----- | -------------------------- | ------------------------------------------------------------------------------ |
| `#10` | `fix/youtube-vinyl-player` | None (music/avatar/circuit files only)                                         |
| `#11` | `codex/portfolio-seo`      | None (`Caddyfile`, `scripts/audit-dist.mjs`, SEO/content/tests untouched here) |
| `#12` | `feat/living-avatar-v2`    | None (avatar/street/header files only)                                         |

## Worktree ownership, production gate, and next actions

- **Ownership released:** all changes were executed in an isolated git worktree; the primary
  checkout's pre-existing branch and uncommitted work were left untouched. Task ownership is
  released upon PR creation and closeout.
- **Production gate withheld:** this PR is not merged to `main` because `main` deploys the live
  portfolio on Railway (`railway.json`, `Dockerfile`). Explicit owner authorization is required
  before merging/deploying.
- **Next actions:** follow-up portfolio work (Open Source redesign, final Blueprint mirror refresh
  after any upstream updates, and multi-agent verification) should base on this exact reviewed
  revision or its verified merged commit on `main`. Any unrelated read-only initiatives must remain
  read-only in this repository until explicitly coordinated.
