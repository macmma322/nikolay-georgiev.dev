# Adoption: new and existing projects

How a project joins the knowledge lifecycle. Everything here is opt-in, plan-first and non-destructive.

> **About the commands.** `ks` stands for the reference implementation's launcher (for example `python ~/.ks/bin/ks.py`). This template ships the schemas, configuration, adapter fragments and examples, not the runtime. The commands are named so you can map them onto your own tooling. See the [README](../README.md) for what is verified and what is an example.

## Principles

- **Plan first, then `--apply`.** `ks project bootstrap` without `--apply` writes nothing to the project. It prints the 11 steps and what each would do.
- **Write only what is missing.** Existing documentation, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and ADR folders are recorded and preserved, never replaced.
- **A dirty working tree blocks all project writes.** Commit or stash first.
- **No remote is ever created or published.** Repository identity is recorded, not provisioned.
- **Idempotent.** Re-running `--apply` writes nothing new (verified in the acceptance run).

## New project

```bash
ks project bootstrap --path ./my-app --purpose "One sentence on why it exists" \
  --requirement "..." --constraint "..."          # plan only
ks project bootstrap --path ./my-app --purpose "..." --apply
```

An empty or missing directory is initialised as a local Git repository on `main`. The result is a registered, local-only project with proportional documentation stubs, a first decision record and (if a graph can be built) a code graph.

## Existing project

```bash
ks project discover ~/work                    # read-only: lists checkouts and registration status
ks project bootstrap --path ~/work/my-app     # plan
ks project bootstrap --path ~/work/my-app --apply
```

- If the checkout has a remote that is already registered (for example from another device), bootstrap **links** this checkout to the shared identity instead of creating a second one.
- Otherwise it **adopts** the checkout: it detects identity, stack, licence and where documentation already lives.
- A session started in an unregistered checkout records a local adoption proposal and does nothing else.

## What bootstrap does: the 11 steps

| # | Step | Behaviour |
|---|---|---|
| 1 | Purpose, requirements, constraints, architecture | Taken from flags, or the first paragraph of an existing README. Reported as `needs-input` if absent. A re-run never erases recorded intent. |
| 2 | Repository identity | Existing remote is recorded. Without one the project is `local-only`. Nothing is created. |
| 3 | Registry | Shared identity (no device paths) goes to the private knowledge repo. This device's checkout path stays in a local, unsynchronised file. |
| 4 | Engineering Blueprint adoption | Adds an `AGENTS.md` that points at the blueprint **only if none exists**. Stronger project governance is preserved. |
| 5 | Provider adapters | Adds thin `CLAUDE.md` and `GEMINI.md` files that import `AGENTS.md`, only where missing. |
| 6 | Capability profile | `core` plus profiles inferred from the detected stack. See [CAPABILITIES](CAPABILITIES.md). |
| 7 | Capability reconciliation | Plan only; installs only approved capabilities. Skipped when no desired-state manifest is available. |
| 8 | Proportional documentation | Creates stubs only for required roles that have no existing equivalent (see profiles below). |
| 9 | Code graph | Deterministic code-only graph in a branch-keyed cache outside the repository. Reported as `failed` rather than aborting if it cannot be built. |
| 10 | Lifecycle hooks and sync | Installs project Git hooks. Provider hooks are device-level, see [CROSS-DEVICE](CROSS-DEVICE.md). |
| 11 | Initial roadmap and decision history | Records one "adopt the engineering lifecycle" decision if the project has none. Refused for client-confidential projects. |

Documentation profiles decide which roles are expected:

| Profile | Required roles |
|---|---|
| `minimal` | readme |
| `standard` | readme, architecture, testing, deployment, known-issues |
| `substantial` | standard roles plus product, requirements, design, security, roadmap, adr, lessons, handoffs |

## Preserving stronger project governance

If the project already has `AGENTS.md`, `CLAUDE.md` or an ADR directory, bootstrap reports `preserved-project-governance`, leaves the files alone and registers their locations. Project source, ADRs, tests and roadmaps stay authoritative. Decision records reference an ADR by path instead of duplicating it.

## Special situations

| Situation | What to do |
|---|---|
| **Dirty working tree** | Bootstrap plans but writes nothing. Commit or stash, then re-run. The same rule makes capability apply skip dirty worktrees. |
| **Local-only project** | Fully supported. No remote is required or created. Visibility is recorded as `local-only`. Identity is the registry id. |
| **Monorepo** | Register explicitly: `ks project register --id <id> --topology monorepo --component id=subpath=type --include <subpath>`. Bootstrap detects components, but registration is where topology is stated. |
| **Multi-repo** | `ks project register --id <id> --topology multi-repo --repo role=remote` (repeat per repository). Link each device's checkout with `ks project link-checkout`. |
| **Archived or unavailable** | `ks project set-state --id <id> --state archived --reason "..."`. The record and its history stay; archived projects are excluded from scanning. A project with no checkout on this device reports as unavailable there instead of failing. |
| **Remote moved or renamed** | `ks project set-identity` records the move with lineage so other devices see the change instead of a new project. |
| **Client-confidential** | Register with `--client-confidential`. Decisions are refused, interrupted sessions stay local-only and nothing is persisted outside the project unless each record is explicitly authorised. Keep knowledge in the client's own repository and ADRs. |
| **Several languages or stacks** | Detection is a hint. Override with `--capability-profile` and `--doc-profile`. |

## After adoption

Verify with `ks project validate` and `ks doctor`. Provider hooks then capture sessions automatically; record significant decisions as described in [KNOWLEDGE-LIFECYCLE](KNOWLEDGE-LIFECYCLE.md).
