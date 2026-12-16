# Skill manager installation

This guide documents two manager options. It describes reproducible package and skill-source pins separately from convenience commands that follow a moving default branch. The blueprint does not install either manager or activate a skill.

## Prerequisites

Use Node.js 22.20 or newer for Vercel Skills 1.9.1. Skillfish 1.0.39 requires Node.js 18 or newer. Use a disposable project first and keep the generated lockfiles under version control.

## Reproducible manager installation

Install exact package versions into a project-local prefix with lifecycle scripts disabled.

```bash
mkdir -p .agent-managers
npm install --ignore-scripts --save-exact --prefix .agent-managers skills@1.9.1 skillfish@1.0.39
npm ci --ignore-scripts --prefix .agent-managers
```

Review the generated `package-lock.json`, package licenses and integrity fields before use. Keep telemetry disabled according to each manager's current documentation. Do not copy global provider state into the project.

## Vercel Skills

Use the local binary from the exact package. The `#COMMIT@SKILL` fragment pins the GitHub commit and selects one skill. The manager records its resolved commit and folder hash in `skills-lock.json`.

```bash
node .agent-managers/node_modules/skills/bin/cli.mjs add \
  https://github.com/OWNER/REPOSITORY#COMMIT@SKILL \
  --global --agent claude-code --copy --yes
node .agent-managers/node_modules/skills/bin/cli.mjs experimental_install \
  --dry-run --frozen-lockfile
```

The convenience form `npx skills add owner/repository` is unpinned. It is suitable for discovery and exploration only. It is not a reproducible restore command.

## Skillfish

Create a versioned `skillfish.json` manifest. The entry syntax supports a commit ref and a skill path.

```json
{
  "version": 1,
  "skills": [
    "OWNER/REPOSITORY@COMMIT/path/to/SKILL"
  ]
}
```

Preview and apply the manifest through the exact local binary.

```bash
node .agent-managers/node_modules/skillfish/dist/index.js install --project --dry-run
node .agent-managers/node_modules/skillfish/dist/index.js install --project --yes
```

The convenience form `skillfish add owner/repository` is unpinned. Use it for discovery only, then replace the entry with a reviewed commit before committing `skillfish.json`.

## Modern Web Guidance (optional web capability)

[Upstream](https://github.com/GoogleChrome/modern-web-guidance) and [official setup documentation](https://developer.chrome.com/docs/modern-web-guidance/get-started). Prefer one installation route per provider; avoid duplicate skill-manager and native marketplace installations. These upstream convenience commands resolve moving versions and are not pinned restore commands. Review the resolved artifacts before activation.

Claude Code:

```sh
claude plugin marketplace add GoogleChrome/modern-web-guidance
claude plugin install modern-web-guidance@googlechrome
```

Codex:

```sh
codex plugin marketplace add GoogleChrome/modern-web-guidance
codex plugin add modern-web-guidance@googlechrome
```

Antigravity CLI:

```sh
agy plugin install https://github.com/GoogleChrome/modern-web-guidance
```

If Windows reports access denied during the installation-directory rename, close related sessions, inspect the destination and temporary directories and check permissions. Retry as the normal user. Do not delete unrelated plugins, disable security software or elevate the agent as a default remedy. The Antigravity settings UI offers another official installation route. Record failures separately from successful installs.

Gemini CLI (a separate provider surface):

```sh
gemini extensions install https://github.com/GoogleChrome/modern-web-guidance --auto-update
```

Auto-update is a convenience option, not an exact-revision restore. An alternative for supported agents is `npx skills add GoogleChrome/modern-web-guidance`; use the reviewed commit and skill selector from the Vercel Skills section for pinned restores. The standalone npm CLI requires Node.js 22 or newer.

Record the actual provider-specific revision and digest, not a version inferred from another provider. Review network behavior: upstream documents collection of usage and CLI search-query information; set `DISABLE_TELEMETRY=1` before invoking the tool if opting out, and verify behavior. Do not send secrets or private source in search terms. Record license, permissions, rollback and smoke-test results in the local capability manifest. For rollback, use the provider's documented removal flow for that exact installation and verify discovery no longer lists it.

For web work, use guidance on relevant browser features after admission, set an explicit project browser-support/Baseline target (default to Baseline Widely available when no project target exists), prefer supported native APIs when they reduce complexity, and test keyboard access, reduced motion and fallbacks in target browsers. Do not enable volatile or origin-trial features by default. Guidance is not proof of compatibility or a mandate to replace working code. No capability is installed by this blueprint.

## Admission boundary

A manager lockfile proves package resolution. It does not approve a skill. Before activation, review the skill's exact source revision, content hash, license, dependencies, permissions, network behavior, provider compatibility and rollback path. A manager listing is inventory evidence.
