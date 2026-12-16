# Codex CLI session wrapper (example)

Codex CLI supports lifecycle hooks, including `SessionStart`, `Stop` and
`SessionEnd`. Prefer them, and review each one when Codex asks you to trust it:
a hook that is not trusted does not run
([Codex hooks](https://learn.chatgpt.com/codex/hooks)).

Use an explicit wrapper where hooks are not trusted or are turned off, such as
a scripted `codex exec` run. `ks` below stands for your own knowledge tooling.
This template does not ship a runtime, so replace it with the command you use.

```bash
ks session-start --project example-web-app --provider codex --session-id codex-001
ks query --project example-web-app "router" --budget 800 --depth 2
ks session-end --project example-web-app --provider codex --session-id codex-001 --verified --next-action "Open PR"
```
