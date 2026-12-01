# Capabilities: discovery, installation and reconciliation

How skills, tools and provider adapters reach a device without silent upgrades and without a bloated global set. This module covers the **per-device lifecycle**; the blueprint-level rules live in [`../../../CAPABILITIES.md`](../../../CAPABILITIES.md), [`../../../MANAGERS.md`](../../../MANAGERS.md) and [`../../../PROFILES.md`](../../../PROFILES.md).

## Discovery is not installation is not approval

| Stage | What it means | Pinned? |
|---|---|---|
| **Discovery** | Searching or browsing for a skill. Convenience commands such as `npx skills add owner/repo` or `skillfish add owner/repo` follow a moving default branch. | No. Exploration only. |
| **Installation** | Putting reviewed content on a device from an exact source revision. | Yes. Exact version or commit plus a digest. |
| **Approval** | A human decision, recorded in a reviewed commit, that a specific revision may be installed. | Yes. A lockfile proves resolution, not approval. |

## Pinned managers

| Manager | Pinned version | Licence | Runtime |
|---|---|---|---|
| Vercel Skills (`skills`) | `1.9.1` | MIT | Node.js 22.20 or newer |
| Skillfish (`skillfish`) | `1.0.39` | AGPL-3.0 | Node.js 18 or newer |

Install each into a project-local or runtime-local prefix with lifecycle scripts disabled and exact versions:

```bash
npm install --ignore-scripts --save-exact --prefix .agent-managers skills@1.9.1 skillfish@1.0.39
```

The full procedure, including commit-pinned `add` forms and the Skillfish manifest, is in [`MANAGERS.md`](../../../MANAGERS.md). In the reference implementation the managers themselves are tracked as `cli-dependency` capabilities (pinned version plus the digest of the reviewed tarball), and reviewed skills are installed by copying from a verified content cache. Either route ends in the same record: exact revision, digest, licence, approval state.

## Adaptive profiles

Not every device or project needs every capability. Each capability declares an **activation** and the **profiles** it belongs to.

| Activation | Meaning |
|---|---|
| `core` | Installed on every device that uses the `core` profile. Keep this list short. |
| `profile:<name>` | Installed only on devices and projects that use that profile (for example a web-frontend profile or a knowledge-tooling profile). |
| `on-demand` | Never part of the standing global set. Installed for a task and removable afterwards. |

Bootstrap proposes profiles from the detected stack: `core` plus matches such as a web-frontend profile for Astro, Next.js, React, Vite, Vue or Svelte, a Unity or Godot game profile, a Python-service profile and so on. Each device also declares its own profiles locally. A capability outside a device's profiles is reported as `deactivate-extra`, a proposal, never an automatic removal.

**Keep the global set small.** Every always-loaded skill costs context on every turn and widens the attack surface. Archive rather than delete when pruning (a same-volume rename is reversible), and prefer project profiles and on-demand activation over `core`.

## Desired state versus observed inventory

| Layer | Synced? | Contents |
|---|---|---|
| **Desired state** (`capabilities/desired-state.json`) | Yes, via the private knowledge or environment repo | Machine-neutral. Per capability: `id`, `kind`, provider targets, pinned `source` and `revision`, `integrity`, `license`, `approval`, `activation`, `profiles`, `install` method. No absolute paths, hostnames, device ids or secrets (the validator rejects them). |
| **Device profile** | No | Which profiles and providers this device uses, local roots, and `auto_apply_kinds` (empty by default). |
| **Observed inventory** | No | What is actually installed here: skill files and digests, MCP server definitions (environment variable names only, never values), plugins, CLI versions. |
| **Plans, journals, backups** | No | Deterministic plans (no timestamps, so equal inputs give an equal `plan_id`), a per-step journal and pre-change copies. |

Only a redacted summary of observed state is shareable. Skeleton of one desired-state entry (placeholders only):

```json
{
  "id": "skill:example-review",
  "kind": "native-skill",
  "providers": ["claude", "codex"],
  "source": { "type": "git", "url": "https://github.com/OWNER/REPOSITORY", "commit": "FULL_COMMIT_SHA", "path": "skills/example-review/SKILL.md" },
  "revision": "FULL_COMMIT_SHA",
  "integrity": "sha256:HEX_DIGEST_OF_REVIEWED_CONTENT",
  "license": "MIT",
  "approval": { "state": "pending", "batch": "A2" },
  "activation": "profile:web-frontend",
  "profiles": ["web-frontend"],
  "install": { "method": "copy", "target": { "root": "claude", "path": "skills/example-review/SKILL.md" } }
}
```

## Approval states

| State | Effect |
|---|---|
| `approved` | May be installed or reconciled. |
| `pending` | Wanted but not yet reviewed. Plans report it as `blocked`. **Silence is never approval.** |
| `blocked` | Reviewed and rejected. |
| `requires-auth` | Needs credentials the repository must not hold. |
| `reference-only` | Listed for reference, never installed. |

Only a reviewed commit that changes `pending` to `approved` approves a capability. An agent must not flip it.

## No silent upgrades

| Plan action | When | Executes? |
|---|---|---|
| `install-missing` | Approved, in profile, absent | Yes |
| `reconcile-revision` | Observed is older than the pin, or the pin enforces | Yes |
| `unreviewed-drift` | Observed is newer than the pin, or its order is unknown | **No.** Review, then re-pin. |
| `deactivate-extra` | Present but outside this device's profiles | No (proposal) |
| `dedupe` | Identical content at several paths | No (proposal) |
| `blocked` | Not approved | No |
| `skip-dirty` | Target is in a Git worktree with uncommitted changes | No (re-checked before every write) |

A newer upstream version needs a new review and a new pin. Apply journals every step, resumes idempotently after an interruption, takes backups, rolls back byte-identically, and defers network actions when offline instead of failing.

## Authorization boundary

| Capability kinds | Install method | Auto-apply |
|---|---|---|
| Native, manager-sourced or agent-role skills; policies | local `copy` | Only if the device lists that kind in `auto_apply_kinds`, and only for approved entries |
| CLI and knowledge dependencies | `npm` / `pypi` | Never. Run only with explicit network and command flags. |
| MCP servers, provider adapters, plugins | config edits | Never. The plan prints the exact edit; the owner applies it to the provider's global configuration. |

Scheduled and session-start checks are **plan-only** by default.

## Commands (reference implementation)

```text
ks capabilities validate
ks capabilities observe [--quick]
ks capabilities plan [--profile NAME] [--event device-startup|session-start|scheduled]
ks capabilities apply [--yes] [--offline] [--allow-network] [--execute-commands]
ks capabilities rollback --plan-id ID
ks capabilities status
```

Without `--yes`, `apply` only previews.

## Limitations

- Skill integrity covers `SKILL.md` only. Supporting files in a skill directory are not pinned yet.
- Skills already on a device with unknown provenance stay **outside** the desired state until provenance is verified. Calling them "core" would assert something nobody checked.
- Adapter merges are detected by a marker string, not by revision.
- Codex plugin versions, Gemini plugins and project-scoped MCP servers are not observed.
- `npx package@version` does not verify a recorded integrity hash at launch.
