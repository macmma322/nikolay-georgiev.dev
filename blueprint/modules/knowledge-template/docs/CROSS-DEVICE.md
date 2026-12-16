# Cross-device use

How several machines share durable knowledge safely, and how to set one up. Only the private knowledge repository is synchronised. Code repositories, caches, credentials and device configuration are not.

> **Status.** Multi-device behaviour was verified with **simulated** devices only: independent local clones plus a bare remote. Only one physical workstation was exercised end to end. Treat the Windows and Linux steps below as an example to review, not as a tested installer. See [SECURITY-AND-LIMITATIONS](SECURITY-AND-LIMITATIONS.md).

## Synchronisation model

| Rule | Detail |
|---|---|
| **One private Git repository** | Durable records only: registry, decision log, documentation reviews, sessions, device descriptors. Check that it is private **before the first push**. |
| **Fast-forward only** | Sync fetches, then updates with `merge --ff-only`. It never force-pushes and never rewrites history. |
| **Append-only, unique files** | Sessions, devices, decisions, decision events and documentation reviews are written once under unique names, so devices rarely touch the same file. |
| **Validation before commit** | Denied file names, binaries, malformed JSON, schema violations, secret patterns and (if installed) `gitleaks detect --no-git --redact` all block the commit. |
| **Offline queue** | If the network or authentication fails, pending changes are recorded in a local queue manifest and retried later. Nothing is lost. Verified: offline, then reconnect, reports `synced`. |
| **Divergence** | If the histories diverged, local files are preserved, only validated unique append-only records are replayed onto the fresh remote base, and any edit to a **shared** file is written as an explicit **conflict record** for a human. It is never auto-resolved. |
| **Hooks off during sync** | Git commands run with `core.hooksPath` pointed at a disabled directory, so remote content cannot run code. |
| **Never pull into dirty dev branches** | Sync touches the knowledge repository only. It does not fetch into project checkouts. Bootstrap and capability apply refuse to write into a dirty worktree. |
| **Secrets never synced** | Device config, local checkout paths, credentials and keys stay on the device. Each device authenticates with its own SSH key or credential manager. Never copy keys between devices. |
| **Unique device id** | Give every device its own `device_id` in its local config. |

Commits use a noreply identity.

## Layout on each device

```text
~/.ks/
  knowledge.json                  device config (device id, paths); never committed
  knowledge.local-projects.json   this device's checkout paths per registered project
  knowledge-base/                 clone of the PRIVATE knowledge repository
  venv-graphify/                  isolated, pinned Graphify install
  runtime/<commit>/               the knowledge tooling at a reviewed commit
  runtime/CURRENT                 active runtime commit (rollback: write the previous id)
  bin/ks.py                       launcher (defaults --config to ~/.ks/knowledge.json)
  cache/                          graphs, session leases, logs (disposable)
  backups/<batch>/                reversible change batches with a manifest
```

## Windows (PowerShell)

```powershell
# 1. Pinned Graphify. Compare the wheel hash with the one you reviewed BEFORE installing.
python -m pip download graphifyy==0.9.124 --no-deps --only-binary=:all: -d $HOME\.ks\dl
(Get-FileHash $HOME\.ks\dl\graphifyy-0.9.124-py3-none-any.whl).Hash
uv venv $HOME\.ks\venv-graphify --python 3.14
uv pip install --python $HOME\.ks\venv-graphify $HOME\.ks\dl\graphifyy-0.9.124-py3-none-any.whl

# 2. Runtime at a reviewed commit, from a checkout of your private environment repo
$sha = git rev-parse --short=12 HEAD
New-Item -ItemType Directory -Force $HOME\.ks\runtime\$sha | Out-Null
git archive HEAD RUNTIME_DIR | tar -x -C $HOME\.ks\runtime\$sha     # RUNTIME_DIR holds the knowledge tooling
Set-Content -NoNewline $HOME\.ks\runtime\CURRENT $sha
# copy the launcher and scheduler scripts into $HOME\.ks\bin\

# 3. Knowledge repo (private). Check visibility BEFORE any push.
gh repo view OWNER/KNOWLEDGE-REPO --json visibility        # must say PRIVATE
git clone https://github.com/OWNER/KNOWLEDGE-REPO $HOME\.ks\knowledge-base
git -C $HOME\.ks\knowledge-base config user.email "YOUR-NOREPLY-ADDRESS"

# 4. Device config: copy config\knowledge.example.json to $HOME\.ks\knowledge.json, then set
#    device.device_id (unique per device), knowledge_repo.local_path, cache.root_path and
#    graphify.binary ($HOME\.ks\venv-graphify\Scripts\graphify.exe). Keep "projects": [].

# 5. Register this device's checkouts (identity comes from the shared registry)
python $HOME\.ks\bin\ks.py project adopt --path $HOME\work\my-app     # links if already registered
python $HOME\.ks\bin\ks.py doctor

# 6. Provider hooks (back up the provider settings first) and, optionally, a scheduled task.
```

## Linux (bash)

```bash
# 1. Pinned Graphify. Compare the wheel hash with the one you reviewed BEFORE installing.
python3 -m pip download graphifyy==0.9.124 --no-deps --only-binary=:all: -d ~/.ks/dl
sha256sum ~/.ks/dl/graphifyy-0.9.124-py3-none-any.whl
uv venv ~/.ks/venv-graphify --python 3.14
uv pip install --python ~/.ks/venv-graphify ~/.ks/dl/graphifyy-0.9.124-py3-none-any.whl

# 2. Runtime at a reviewed commit, from a checkout of your private environment repo
sha=$(git rev-parse --short=12 HEAD)
mkdir -p ~/.ks/runtime/"$sha"
git archive HEAD RUNTIME_DIR | tar -x -C ~/.ks/runtime/"$sha"
printf %s "$sha" > ~/.ks/runtime/CURRENT
# copy the launcher and scheduler scripts into ~/.ks/bin/

# 3. Knowledge repo (private). Check visibility BEFORE any push.
gh repo view OWNER/KNOWLEDGE-REPO --json visibility        # must say PRIVATE
git clone https://github.com/OWNER/KNOWLEDGE-REPO ~/.ks/knowledge-base
git -C ~/.ks/knowledge-base config user.email "YOUR-NOREPLY-ADDRESS"

# 4. Device config: copy config/knowledge.example.json to ~/.ks/knowledge.json, then set a unique
#    device.device_id, knowledge_repo.local_path, cache.root_path and
#    graphify.binary (~/.ks/venv-graphify/bin/graphify). Keep "projects": [].

# 5. Register this device's checkouts
python3 ~/.ks/bin/ks.py project adopt --path ~/work/my-app
python3 ~/.ks/bin/ks.py doctor

# 6. Optional timer: stage the units, review them, then enable
python3 ~/.ks/bin/ks.py stage-systemd --target-dir ~/.config/systemd/user
systemctl --user daemon-reload && systemctl --user enable --now ks-sync.timer
```

## Provider hooks

Back up the provider settings first and merge next to existing hooks.

- **Claude Code**: run `ks hook --provider claude --event SessionStart|Stop|SessionEnd` with a timeout of 30 seconds, as in [`../adapters/claude-hooks.example.json`](../adapters/claude-hooks.example.json). It reads Claude's own session id and working directory from the payload.
- **Codex CLI** has `SessionStart`, `Stop` and `SessionEnd` hooks, which run only after you review and trust them ([Codex hooks](https://learn.chatgpt.com/codex/hooks)). `SessionEnd` gets three seconds at most, so keep it to one short local write. Where the hooks are not trusted, for example in a fresh `codex exec` setup, sessions close by lease expiry. See [`../adapters/codex-wrapper.md`](../adapters/codex-wrapper.md) for the explicit-wrapper alternative.
- **Gemini CLI**: unverified. See [`../adapters/gemini-hooks.example.json`](../adapters/gemini-hooks.example.json) and the limitations list.

## Rollback

- Runtime: write the previous commit id to `runtime/CURRENT`.
- Provider settings, skills, plugins: restore from the change batch's backup manifest (preview first, then apply).
- Scheduler: unregister the task or disable the timer.
- Everything under `~/.ks` can be deleted. The private knowledge repository keeps the durable records.
