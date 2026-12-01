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

## Admission boundary

A manager lockfile proves package resolution. It does not approve a skill. Before activation, review the skill's exact source revision, content hash, license, dependencies, permissions, network behavior, provider compatibility and rollback path. A manager listing is inventory evidence.
