# Engineering blueprint: a portable CLAUDE.md

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**English** · [Български](#на-български)

The working rules I give AI coding agents (Claude Code, OpenAI Codex, Google
Antigravity) in every repository: engineering principles, an evidence hierarchy, a workflow
scaled to risk, agent coordination, Git, testing, security, documentation and
closeout rules. Project specifics are `<PLACEHOLDER>`s you fill in.

Shared for learning and development use by
[Nikolay Georgiev](https://nikolay-georgiev.dev/open-source). Read it online
at <https://nikolay-georgiev.dev/open-source/blueprint>.

## Quick start

```bash
# In a new project (does not overwrite an existing CLAUDE.md)
[ -e CLAUDE.md ] || curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o CLAUDE.md
```

```powershell
# Windows PowerShell
if (-not (Test-Path CLAUDE.md)) { Invoke-WebRequest https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -OutFile CLAUDE.md }
```

Then fill in section 0 and delete what does not apply. Already have a
`CLAUDE.md`? Import the blueprint next to it instead: see the setup guide.

**Codex, Antigravity or several agents?** Put the rules in `AGENTS.md` and let
`CLAUDE.md` import it: [setup guide, step 2](SETUP.md#2-use-it-in-a-new-project).

**Want your agent to do it?** The
[setup page](https://nikolay-georgiev.dev/open-source/setup) builds one prompt
for your agent, system, project and scope. The prompt asks the agent to
inspect first, propose a plan and wait for your approval.

## What is public and what is not

| | Contents |
|---|---|
| **Public, usable now** | The rules, profiles, workflows, adapters, capability catalogue, knowledge template and validation script in this repository |
| **Private, described only** | The maintainer's own runtime: knowledge tooling, agent mailbox, task supervisor and dashboard. Entries marked "Not published" |
| **Planned or unproven** | Entries marked candidate or awaiting verification. A public runtime is not available, and no date is promised |

## Documentation

|                      | English                                                                  | Български                                |
| -------------------- | ------------------------------------------------------------------------ | ---------------------------------------- |
| Setup guide          | [SETUP.md](SETUP.md)                                                     | [SETUP.bg.md](SETUP.bg.md)               |
| The rules            | [CLAUDE.md](CLAUDE.md)                                                   | English only (agents read it as written) |
| Optional profiles    | [PROFILES.md](PROFILES.md)                                               |                                          |
| Lifecycle workflows  | [WORKFLOWS.md](WORKFLOWS.md)                                             |                                          |
| Provider adapters    | [AGENTS.example.md](AGENTS.example.md), [GEMINI.example.md](GEMINI.example.md), [Antigravity rule](examples/antigravity-rule.example.md) | |
| Knowledge template   | [modules/knowledge-template](modules/knowledge-template/README.md)       | [README.bg.md](modules/knowledge-template/README.bg.md) |
| Capability catalogue | [CAPABILITIES.md](CAPABILITIES.md)                                       | [CAPABILITIES.bg.md](CAPABILITIES.bg.md) |
| Skill manager guide  | [MANAGERS.md](MANAGERS.md)                                               |                                          |
| Catalogue data       | [catalogue/capabilities.json](catalogue/capabilities.json)               |                                          |
| Manifest example     | [MANIFEST.example.json](MANIFEST.example.json)                           |                                          |
| Example project file | [examples/CLAUDE.project-example.md](examples/CLAUDE.project-example.md) |                                          |
| Release history      | [CHANGELOG.md](CHANGELOG.md)                                             |                                          |

The guide covers prerequisites, new and existing projects, personal
(user-level) setup, checking that it loaded, customising, updating and
removing it and troubleshooting, on Windows, macOS and Linux.

## Scope and boundaries

This repository keeps five layers deliberately distinct:

- **Public reusable engineering guidance:** `CLAUDE.md`, `PROFILES.md`,
  `WORKFLOWS.md`, `SETUP.md`, and `SETUP.bg.md` are plain Markdown instructions
  for coding agents and engineers.
- **Native provider configuration:** `AGENTS.example.md` and `GEMINI.example.md`
  are thin example entrypoints. Native permissions, sandboxes, model access,
  and agent definitions remain configured in each provider's own CLI.
- **Optional external capabilities:** `catalogue/capabilities.json`, the two
  `CAPABILITIES` files rendered from it, `MANAGERS.md`, and
  `MANIFEST.example.json` document reviewed starting points, commit-pinned Vercel Skills (`1.9.1`) and Skillfish (`1.0.39`) workflows, and
  unpinned convenience boundaries. Nothing is installed automatically.
- **Verified automation:** `scripts/validate_blueprint.py` and CI check the
  manifest, the capability catalogue and its rendered tables, local Markdown links, license presence, and secret/path hygiene.
  Guidance files themselves do not enforce permissions or verify code.
- **Private workstation recovery:** machine-specific inventories, recovery
  scripts, and private configurations live outside this public repository and
  are never published here.

**What it is not:** it does not install Claude Code, Codex, or Antigravity,
grant access to models or subscriptions, enforce permissions, or provide an
automated multi-agent orchestrator.

## Contributing

Issues and pull requests are welcome. Small, focused changes with a reason are
the easiest to accept; open an issue before a large rewrite.

## License

[MIT](LICENSE) © 2026 Nikolay Georgiev. Use, copy, modify and redistribute
it, commercially or not, as long as the copyright and license notice stay
with it.

---

## На български

Правилата, които давам на AI агентите за програмиране (Claude Code, OpenAI
Codex, Google Antigravity) във всяко хранилище: инженерни принципи, йерархия на
доказателствата, работен процес според риска, координация на агентите, Git,
тестване, сигурност, документация и отчет при приключване. Подробностите за
проекта са полета `<PLACEHOLDER>`, които попълвате.

- **Настройка:** [SETUP.bg.md](SETUP.bg.md), с примери за Windows, macOS и
  Linux. [Страницата за настройка](https://nikolay-georgiev.dev/bg/open-source/setup)
  съставя готов промпт за вашия агент.
- **Публично и частно:** правилата, профилите, каталогът и шаблонът за знания са
  тук. Собствената ми среда (пощенска кутия за агенти, супервайзор и табло) е
  частна и е само описана.
- **Самите правила:** [CLAUDE.md](CLAUDE.md), на английски, защото агентите
  ги четат такива, каквито са написани.
- **Допълнителни профили:** [PROFILES.md](PROFILES.md),
  [WORKFLOWS.md](WORKFLOWS.md), [CAPABILITIES.bg.md](CAPABILITIES.bg.md) и
  [MANAGERS.md](MANAGERS.md). Те са по избор и служат като насоки, без да
  инсталират инструменти или да променят права.
- **Онлайн:** <https://nikolay-georgiev.dev/bg/open-source>
- **Лиценз:** [MIT](LICENSE).
