# Codex CLI Wrapper Example (Public Template)

Because Codex CLI does not currently expose native `SessionStart` / `SessionEnd` hooks, run explicit wrapper commands around sessions:

```bash
python scripts/ks.py --config knowledge.local.json session-start --project example-web-app --provider codex --session-id codex-001
python scripts/ks.py --config knowledge.local.json query --project example-web-app "router" --budget 800 --depth 2
python scripts/ks.py --config knowledge.local.json session-end --project example-web-app --provider codex --session-id codex-001 --verified --next-action "Open PR"
```
