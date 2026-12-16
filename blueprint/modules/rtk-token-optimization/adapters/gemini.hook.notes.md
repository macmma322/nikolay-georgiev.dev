# Gemini CLI Integration Notes (`rtk-oss v1.3.0`)

Verified via `rtk -v init -g --gemini --dry-run`:

1. **Global-only upstream support**: `rtk init --gemini` (project-local) exits with `rc=1` (`rtk: Gemini support is global-only. Use: rtk init -g --gemini`).
2. **Linux / macOS / Git Bash**: Creates `~/.gemini/hooks/rtk-hook-gemini.sh` (`#!/bin/bash\nexec rtk hook gemini`), patches `~/.gemini/settings.json` hooks, and appends awareness instructions to `~/.gemini/GEMINI.md`.
3. **Windows Native Caveat**: Because `rtk-hook-gemini.sh` uses `#!/bin/bash`, native Windows PowerShell environments without Bash on `PATH` should invoke `rtk hook gemini` directly (or use Git Bash) rather than relying on `.sh` shebang execution.
4. **Security / Dry-Run Warning**: `rtk -v init -g --gemini --dry-run` prints the full patched `~/.gemini/settings.json` to stdout. Ensure all API keys live in OS environment variables rather than inline JSON before running verbose dry-runs.
5. **Approval Gate**: Do not apply global `~/.gemini/settings.json` or `~/.gemini/GEMINI.md` changes without explicit owner approval and timestamped backup.

If the owner approves a Gemini hook, replace the generated bare executable
reference with the qualified absolute path before enabling it. Check the
executable's SHA-256 against the [hardened build record](../README.md#hardened-project-scoped-install)
and quote the path for the host shell.
