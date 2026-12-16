# Setup guide

[Български](SETUP.bg.md)

This guide shows how to put the engineering blueprint (`CLAUDE.md`) to work
with Claude Code, OpenAI Codex or Google Antigravity: in a new project, in a
repository that already has instructions, or as your personal default.

Prefer to let your agent do it? The
[setup page](https://nikolay-georgiev.dev/open-source/setup) builds one prompt
from your agent, system, project and scope.

## What you get

`CLAUDE.md` is a plain Markdown file of working rules for an AI coding agent:
engineering principles, an evidence hierarchy, a workflow scaled to risk, Git,
testing, security and documentation rules. Your agent reads it as context. It
is guidance, not enforced configuration: it does not install anything, grant
model access, change permissions or configure other tools.

## Choose how much to adopt

| Level        | What you add                                                                                                            | Choose it when                                      |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **Core**     | The rules file and the entry file your agent reads                                                                       | You want better defaults today                      |
| **Standard** | Core, plus the [profiles](PROFILES.md), [workflows](WORKFLOWS.md) and a [capability manifest](MANIFEST.example.json)     | Several people or agents work in the repository     |
| **Advanced** | Standard, plus the [knowledge template](modules/knowledge-template/README.md) and tools you review one at a time        | Work spans many sessions and decisions get lost     |

There is no "full runtime" level. The maintainer's own mailbox, supervisor and
dashboard are private and are not part of this repository.

## Prerequisites

**Git**, and one supported agent, installed and signed in. Use the official
command for your system. These commands download and run the vendor's own
installer, so open the linked page first if you want another method.

| Agent              | macOS, Linux, WSL                                                   | Windows PowerShell                                                                        | Check              | Official guide                                                 |
| ------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------- |
| Claude Code        | `curl -fsSL https://claude.ai/install.sh \| bash`                   | `irm https://claude.ai/install.ps1 \| iex`                                                | `claude --version` | [Setup](https://code.claude.com/docs/en/setup)                 |
| OpenAI Codex       | `curl -fsSL https://chatgpt.com/codex/install.sh \| sh`             | `powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 \| iex"` | `codex --version`  | [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)          |
| Google Antigravity | `curl -fsSL https://antigravity.google/cli/install.sh \| bash`      | `irm https://antigravity.google/cli/install.ps1 \| iex`                                   | `agy --version`    | [Antigravity](https://antigravity.google/docs/install?tab=cli) |

Sign in through the agent itself: start `claude` or `codex` and follow the
prompt, or run `agy login`. Never paste a credential into a project file or
into a prompt. Claude Code needs a paid plan, a Console account or a supported
cloud provider.

On Windows, [Git for Windows](https://git-scm.com/downloads/win) also gives
Claude Code its Bash tool; without it, Claude Code uses PowerShell.

## Where each agent looks for instructions

| Agent       | Project                                                                          | Personal default                                   | Notes                                                                                                     |
| ----------- | -------------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Claude Code | `./CLAUDE.md` or `./.claude/CLAUDE.md`; notes only for you in `./CLAUDE.local.md` | `~/.claude/CLAUDE.md`                              | Pulls in another file with an `@path` line. Reads `AGENTS.md` by itself only when there is no `CLAUDE.md`. |
| Codex       | `AGENTS.md` in each folder from the repository root down to where you start       | `~/.codex/AGENTS.md`                               | No documented import syntax. The default limit for all files together is 32 KiB.                           |
| Antigravity | `AGENTS.md` or `GEMINI.md` from the workspace up to the repository root           | `~/.gemini/AGENTS.md`                              | Also reads `.agents/rules/*.md`. Each needs a `trigger` in its frontmatter, or it is dropped silently.     |

Sources: [Claude Code memory](https://code.claude.com/docs/en/memory),
[Codex AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
[Antigravity rules](https://antigravity.google/docs/rules). Checked on
2026-12-16. Gemini CLI is an older, separate product with its own settings; see
[GEMINI.example.md](GEMINI.example.md).

## 1. Get the files

Clone the repository **next to** your project, not inside it, and choose an
exact revision. `v2.0.0` is the latest tagged release; a full commit hash works
in the same place.

```bash
git clone https://github.com/macmma322/engineering-blueprint.git
git -C engineering-blueprint checkout v2.0.0
```

Read `CLAUDE.md` before you use it. It will steer your agent in every session.

**Only need the one file?** Download it, or use the **Download CLAUDE.md**
button on <https://nikolay-georgiev.dev/open-source>:

```bash
# macOS, Linux, WSL
curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o engineering-blueprint.md
```

```powershell
# Windows PowerShell
Invoke-WebRequest https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -OutFile engineering-blueprint.md
```

## 2. Use it in a new project

Run these from the project root. They never overwrite an existing file.

**Claude Code only:**

```bash
# macOS, Linux, WSL
if [ -e CLAUDE.md ]; then
  echo "CLAUDE.md already exists: follow step 3 instead."
else
  curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o CLAUDE.md
fi
```

```powershell
# Windows PowerShell
if (Test-Path CLAUDE.md) {
  Write-Host "CLAUDE.md already exists: follow step 3 instead."
} else {
  Invoke-WebRequest https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -OutFile CLAUDE.md
}
```

**Codex, Antigravity or several agents:** put the same rules in `AGENTS.md`,
which Codex and Antigravity read directly, and let `CLAUDE.md` import it. One
file holds the rules, so the agents cannot drift apart. These commands use the
clone from step 1.

```bash
# macOS, Linux, WSL
[ -e AGENTS.md ] || cp ../engineering-blueprint/CLAUDE.md AGENTS.md
[ -e CLAUDE.md ] || printf '@AGENTS.md\n' > CLAUDE.md
```

```powershell
# Windows PowerShell
if (-not (Test-Path AGENTS.md)) { Copy-Item ../engineering-blueprint/CLAUDE.md AGENTS.md }
if (-not (Test-Path CLAUDE.md)) { Set-Content CLAUDE.md '@AGENTS.md' -Encoding ascii }
```

Skip the `CLAUDE.md` line if nobody uses Claude Code.

Then fill in **section 0**: replace every `<PLACEHOLDER>` with your project
name, stack, integration branch and the exact commands for running, testing
and building. Delete the sections that do not apply. Commit the files so the
whole team gets the same rules.

## 3. Add it to a repository that already has instructions

Keep your existing files. Put the blueprint beside them, so your project rules
stay yours and the generic rules stay easy to update.

**Claude Code only:**

```bash
# macOS, Linux, WSL
mkdir -p .claude
curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o .claude/engineering-blueprint.md
```

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force .claude | Out-Null
Invoke-WebRequest https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -OutFile .claude/engineering-blueprint.md
```

Add one line to your existing `CLAUDE.md`, outside any code block:

```text
@.claude/engineering-blueprint.md
```

**Codex, Antigravity or several agents:** use one shared folder.

```bash
# macOS, Linux, WSL
mkdir -p .agents
[ -e .agents/engineering-blueprint.md ] || cp ../engineering-blueprint/CLAUDE.md .agents/engineering-blueprint.md
```

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force .agents | Out-Null
if (-not (Test-Path .agents/engineering-blueprint.md)) { Copy-Item ../engineering-blueprint/CLAUDE.md .agents/engineering-blueprint.md }
```

Then add the matching line to each entry file:

- `CLAUDE.md`: `@.agents/engineering-blueprint.md`
- `AGENTS.md`: the two sentences in [AGENTS.example.md](AGENTS.example.md),
  which ask the agent to read the file. Codex has no import syntax, so ask it
  to confirm in step 6.

Finish with the same three checks for every agent:

1. Delete **section 0** from the copied blueprint; your own file already
   describes the project.
2. Read both files for contradictions. If two rules disagree, the agent may
   follow either, so keep the one you mean and delete the other.
3. Rules in your own file should say when they override the blueprint, for
   example "Use Yarn, not npm, despite the blueprint."

See [`examples/CLAUDE.project-example.md`](examples/CLAUDE.project-example.md)
for a short project file that imports the blueprint.

## 4. Make it your personal default

This applies the rules to every project on your machine, together with each
project's own file. It changes a user-level file, so read what is there first.
These commands never replace an existing file.

**Claude Code:**

```bash
# macOS, Linux, WSL
mkdir -p ~/.claude
if [ -e ~/.claude/CLAUDE.md ]; then
  curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o ~/.claude/engineering-blueprint.md
  echo "Add this line to ~/.claude/CLAUDE.md: @~/.claude/engineering-blueprint.md"
else
  curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o ~/.claude/CLAUDE.md
fi
```

```powershell
# Windows PowerShell
$dir = Join-Path $env:USERPROFILE '.claude'
New-Item -ItemType Directory -Force $dir | Out-Null
$url = 'https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md'
if (Test-Path (Join-Path $dir 'CLAUDE.md')) {
  Invoke-WebRequest $url -OutFile (Join-Path $dir 'engineering-blueprint.md')
  Write-Host "Add this line to $dir\CLAUDE.md: @~/.claude/engineering-blueprint.md"
} else {
  Invoke-WebRequest $url -OutFile (Join-Path $dir 'CLAUDE.md')
}
```

**Codex** reads `~/.codex/AGENTS.md` (or the folder in `CODEX_HOME`), and
**Antigravity** reads `~/.gemini/AGENTS.md`. Run the line for the agent you
use, from the folder that holds your clone:

```bash
# macOS, Linux, WSL
mkdir -p ~/.codex && { [ -e ~/.codex/AGENTS.md ] || cp engineering-blueprint/CLAUDE.md ~/.codex/AGENTS.md; }
mkdir -p ~/.gemini && { [ -e ~/.gemini/AGENTS.md ] || cp engineering-blueprint/CLAUDE.md ~/.gemini/AGENTS.md; }
```

```powershell
# Windows PowerShell
foreach ($dir in "$HOME/.codex", "$HOME/.gemini") {
  New-Item -ItemType Directory -Force $dir | Out-Null
  if (-not (Test-Path "$dir/AGENTS.md")) { Copy-Item engineering-blueprint/CLAUDE.md "$dir/AGENTS.md" }
}
```

If the file already exists, nothing is copied: merge by hand the sections you
want.

In a personal file, leave section 0 as general preferences or delete it;
project facts belong in each project's own file.

**Several projects?** Keep one clone at one revision, set the personal default
once, and give each repository a short file with its own facts and commands.

## 5. Add profiles and capabilities (Standard and Advanced)

Copy only what you will use. Run this from the project root:

```bash
# macOS, Linux, WSL
mkdir -p .agents/blueprint
for f in PROFILES.md WORKFLOWS.md MANIFEST.example.json; do
  [ -e ".agents/blueprint/$f" ] || cp "../engineering-blueprint/$f" .agents/blueprint/
done
```

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force .agents/blueprint | Out-Null
foreach ($f in 'PROFILES.md', 'WORKFLOWS.md', 'MANIFEST.example.json') {
  if (-not (Test-Path ".agents/blueprint/$f")) { Copy-Item "../engineering-blueprint/$f" .agents/blueprint/ }
}
```

- In `PROFILES.md`, keep the sections the table at its top lists for your kind
  of project and delete the rest.
- Do not import these files. Add one line to your entry file instead: "Read the
  matching section of `.agents/blueprint/PROFILES.md` before work in that area."
  Text that loads in every session costs attention in every session.
- Record each external tool in the manifest before anyone installs it. The
  [capability catalogue](CAPABILITIES.md) is a list of starting points, not an
  install-everything recipe.

For the Advanced level, follow the
[knowledge template](modules/knowledge-template/README.md). It ships schemas,
examples and hook fragments. It does not ship a runtime.

## 6. Check that it loaded

Start a new session in the project, then:

| Agent       | Check                                                                                                                                                               |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code | Run `/context`. The blueprint file, or the file that imports it, appears under **Memory files**. Approve an import from outside the project when asked.               |
| Codex       | Run `codex --ask-for-approval never "List the instruction sources you loaded."` or ask the same in a session. If your `AGENTS.md` points at the blueprint, ask for one rule from it. |
| Antigravity | There is no documented command that lists loaded rules. Ask "Which instruction files apply to this workspace?" and then for one rule from the blueprint.              |

An agent that only says "yes" has not proved anything. Ask it to quote a rule
and name the file.

## Customize it

- **Keep it short.** Every line is read in every session. Aim for under about
  200 lines per file and delete what your team does not need.
- **Be specific.** "Run `npm test -- --run` before committing" is followed
  more reliably than "test your code".
- **Split by area** when a project grows: `.claude/rules/*.md` for Claude Code,
  `.agents/rules/*.md` for Antigravity, an `AGENTS.md` in the subfolder for
  Codex.
- **Personal notes** for one repository go in `CLAUDE.local.md`, which you add
  to `.gitignore`.
- When a rule turns out to be wrong, change the file, not your prompt.

## Update it

- **Clone:** `git -C engineering-blueprint fetch --tags`, read the
  [changelog](CHANGELOG.md), then check out the new tag or commit and compare
  it with your copy (`git diff --no-index`). Take the changes you want.
- **Copied file:** copy it again only if you have not edited it; otherwise
  compare first. This is why step 3 keeps your own rules in a separate file.

## Undo it

Everything above is a text file in a known place, so undoing it means removing
those files:

1. In a project, revert the commit that added them. Before a commit, delete
   only the files you added: `AGENTS.md` or `CLAUDE.md` if step 2 created them,
   `.claude/engineering-blueprint.md`, `.agents/engineering-blueprint.md` and
   `.agents/blueprint/`. Then remove the line that points at them.
2. For a personal default, delete the copied file, or remove the line you
   added, in `~/.claude`, `~/.codex` or `~/.gemini`.
3. Start a new session and repeat step 6. The blueprint should be gone.

Removing the blueprint does not remove your agent. Claude Code documents its
own [uninstall steps](https://code.claude.com/docs/en/setup#uninstall-claude-code);
for the others, use the official guide linked above.

## Troubleshooting

| Problem                                    | What to check                                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The agent ignores the rules                | Repeat step 6. If the file is missing, check its name (capitals matter on Linux and macOS) and that you started the agent in the project folder or below it.                          |
| The `@path` import does nothing            | It works in Claude Code only. The line must not be inside backticks or a code block, and the path is relative to the file that contains it. Approve external imports when asked.      |
| Codex loads only part of the rules         | All `AGENTS.md` files share a size limit (`project_doc_max_bytes`). Shorten the files before you raise it.                                                                            |
| Codex ignores `AGENTS.md`                  | Look for an `AGENTS.override.md` in the same folder: it wins.                                                                                                                         |
| Antigravity ignores a file in `.agents/rules` | The frontmatter needs `trigger: always_on`, `model_decision`, `glob` or `manual`. See [the example](examples/antigravity-rule.example.md).                                          |
| Two rules conflict                         | Remove one. An agent may follow either when instructions disagree.                                                                                                                    |
| `claude` is not recognized                 | Open a new terminal after installing. Then see [Troubleshoot installation](https://code.claude.com/docs/en/troubleshoot-install). `claude doctor` prints a read-only diagnosis.      |
| PowerShell says `irm` or `&&` is not valid | You are in CMD, not PowerShell, or the other way round. Use the command for your shell.                                                                                               |
| Download fails                             | Check that `raw.githubusercontent.com` is reachable, or use the Download button on the website.                                                                                      |

## Contribute

Issues and pull requests are welcome at
<https://github.com/macmma322/engineering-blueprint>. Small, focused changes
with a reason are the easiest to accept; open an issue before a large
rewrite. Keep the file free of personal data, private paths and
project-specific rules.

## License

The blueprint is released under the [MIT License](LICENSE). You may use, copy,
modify, merge, publish, distribute, sublicense and sell copies, in personal or
commercial work, as long as the copyright notice and the license text stay
with the substantial parts you reuse. It comes without any warranty.
