# AGENTS.md adapter

`AGENTS.md` is the entry file that OpenAI Codex and Google Antigravity read.
Claude Code reads it through an `@AGENTS.md` line in `CLAUDE.md`. This page
shows two ways to use it. It does not configure an agent or grant access by
itself; permissions stay in each provider's own settings.

## New project: AGENTS.md holds the rules

Copy the blueprint's `CLAUDE.md` to `AGENTS.md`, fill in section 0, and create
a `CLAUDE.md` with one line:

```text
@AGENTS.md
```

## Existing project: AGENTS.md points at the rules

Keep your `AGENTS.md`. Copy the blueprint to
`.agents/engineering-blueprint.md` and add this near the top:

```markdown
Before any work in this repository, read `.agents/engineering-blueprint.md`
and follow it. The rules in this file win where the two disagree.
```

Codex has no documented import syntax, so this is a request to read a file, not
an import. Ask the agent to quote a rule from the blueprint to confirm that it
did. If the file must always load, use the first method.

## Keep in mind

- Codex joins every `AGENTS.md` from the repository root down to the folder you
  start in, up to 32 KiB in total by default. An `AGENTS.override.md` replaces
  the `AGENTS.md` beside it.
- Antigravity reads `AGENTS.md` from the workspace up to the repository root. It
  does not scan folders below the workspace.
- Neither file enforces anything. Use the provider's sandbox and approval
  settings for that, and leave them on.
