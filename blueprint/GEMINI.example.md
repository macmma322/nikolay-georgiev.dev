# GEMINI.md adapter

Two different Google products read a file called `GEMINI.md`. Check which one
you have before you copy settings between them.

| Product            | Project instructions                                  | Personal default                                | Extra rules and skills                             |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------- |
| Google Antigravity | `AGENTS.md` or `GEMINI.md`, workspace and parents     | `~/.gemini/AGENTS.md` or `~/.gemini/GEMINI.md`  | `.agents/rules/*.md`, `.agents/skills/`            |
| Gemini CLI (older) | `GEMINI.md`; `context.fileName` can select another    | `~/.gemini/GEMINI.md`                           | Its own extensions, settings and MCP configuration |

For Antigravity, use `AGENTS.md` (see [AGENTS.example.md](AGENTS.example.md)),
so one file serves Codex as well. An always-on rule file works too: see
[examples/antigravity-rule.example.md](examples/antigravity-rule.example.md).

If your team still uses `GEMINI.md`, keep it thin:

```markdown
Before any work in this repository, read `AGENTS.md` and the matching section
of the project's profiles. The rules in those files are the shared policy.
```

In Gemini CLI, `/memory show` prints what loaded. Antigravity documents no such
command, so ask the agent which files apply.

This file is an example. It does not install extensions, configure MCP servers
or grant access. Sources:
[Antigravity rules](https://antigravity.google/docs/rules),
[migration from Gemini CLI](https://antigravity.google/docs/cli/gcli-migration),
[Gemini CLI context files](https://geminicli.com/docs/cli/gemini-md/).
