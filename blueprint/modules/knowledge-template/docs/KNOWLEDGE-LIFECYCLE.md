# Knowledge lifecycle

Sessions, decision records, documentation freshness and bounded retrieval. Project source, ADRs, tests and roadmaps stay authoritative; everything described here is a curated, append-only layer beside them. Command names (`ks ...`) are those of the reference implementation, see the [README](../README.md).

## 1. Session lifecycle

| Phase | What happens | Cost |
|---|---|---|
| **Start** | Recover other sessions that were genuinely abandoned, create this session's lease, load a bounded orientation (at most 8 task-relevant records and 4000 characters), print at most 1200 characters. Sync and graph refresh run in a **detached background process**, never in the foreground. | Fast; no network wait |
| **Checkpoint** | Each turn renews the lease (a cheap heartbeat). A durable checkpoint is written only on meaningful progress and is debounced (120 s by default). | A debounced call writes nothing durable |
| **End** | If there are no durable notes and no code change, it is a **no-op**: the active file is removed and no empty commit is made. Otherwise: redact, incremental graph refresh, write the closeout record, sync. | No-op is near-instant |
| **Interruption** | Crash, closed terminal or exhausted quota: nothing runs at the end. The next start recovers the session from its last checkpoint and records it as `interrupted` with the evidence for that verdict. | Nothing lost beyond the last checkpoint |

Session ids come from the provider's own hook payload. A fixed shared id would make concurrent sessions overwrite each other.

### Interruption, quota exhaustion and concurrency

A session is declared interrupted only when **both** hold:

1. its **lease** has expired (no heartbeat or checkpoint within the lease, 30 minutes by default), and
2. its **owner process** is provably gone: the recorded agent PID is dead, or the PID was reused by a different process (the creation time differs).

The owner is the agent process (PID plus creation time) found by walking up the process ancestors. If no owner could be identified, an expired lease alone is enough. A session whose owner is alive is **never** marked interrupted, however quiet it is, so a long tool run or a wait for quota renewal is safe. Two sessions running at once on one project each stay `alive` and do not interrupt each other (verified in the acceptance run; PID reuse is covered by the test suite).

Sessions without a working session-end hook (for example Codex hooks that nobody has trusted yet) close by lease expiry and are recorded as `interrupted` unless `ks session-end` is run explicitly.

## 2. Decision records

Significant decisions are **write-once** files plus event files. Nothing is edited after creation.

```text
decision-log/<project_id>/<decision_id>.json
decision-log/<project_id>/events/<utc>__<decision_id>__<event>__<suffix>.json   (created | status-changed | superseded)
```

Fields (see [`../examples/decision-record.template.json`](../examples/decision-record.template.json)):

| Field | Meaning |
|---|---|
| `title`, `significance` | Short name. `significance` is one of `architectural`, `product`, `security`, `operational`, `process`, `data`, `dependency`. Trivial edits get no decision; Git already holds them. |
| `what_changed` | The change itself. |
| `why` | The reason. |
| `previous` | The state before the change. |
| `alternatives` | At least one option considered, or `none viable: <why>`. |
| `evidence` | Tests, benchmarks or reviews. **Required for `verified`.** |
| `consequences` | What follows, good and bad. |
| `related` | `commits`, `prs`, `tasks`. |
| `limitations` | What this does not cover or has not been proven. |
| `next_actions` | Follow-ups. |
| `status` | `proposed`, `accepted`, `verified`, `rejected`. Agents claim at most `accepted`; `verified` needs evidence. |
| `supersedes`, `adr_path` | Predecessor id; path to the project's authoritative ADR, referenced instead of duplicated. |

Additional rules: secret-like content is rejected, absolute paths are redacted, every record carries `"untrusted_data": true`, and client-confidential projects are refused.

**Supersession.** To change a decision, write a new one with `supersedes: <old id>`. This also appends a `superseded` event. The old file stays byte-identical (verified). The current state is "all decisions minus those with a `superseded` event"; `ks decision lineage` walks oldest to newest. Because every file is unique, two devices can add decisions without a merge conflict.

```bash
ks decision add --project my-app --title "..." --what-changed "..." --why "..." \
  --significance architectural --alternative "..." --evidence "tests: all green" --status accepted
ks decision add --project my-app --title "..." ... --supersedes <old-decision-id>
```

## 3. Documentation freshness versus code-graph freshness

Two signals, never conflated.

| | Code-graph freshness | Documentation semantic freshness |
|---|---|---|
| Question | Does the graph match the code? | Did someone read this document against the current code? |
| Method | Checksum and `HEAD` comparison, deterministic | A recorded review (`ks docs mark-reviewed`) |
| States | `fresh`, `docs-stale`, `missing`, `failed` | `checksum-tracked`, `semantically-reviewed`, `changed-since-review`, `code-changed-since-review` (also `missing`, `unavailable-on-device`) |

> **Graphify in `--code-only` mode does not semantically index documentation.** It extracts code. Changed `.md`, `.mdx` and `.txt` files are tracked by checksum and flagged `docs_stale` (`freshness: docs-stale`) so that agents read the relevant document directly instead of trusting a graph that cannot know what it says.

A checksum match alone is `checksum-tracked`, never `semantically-reviewed`. Session end flags authoritative documents that the change probably invalidated, using path heuristics (manifests and configs suggest architecture, Dockerfiles and CI suggest deployment, authentication code suggests security, routes suggest product, test configs suggest testing). A flag is a prompt to read, not a verdict.

```bash
ks docs status --project my-app
ks docs mark-reviewed --project my-app --role architecture --method semantic-update --summary "What was checked"
```

Semantic freshness depends on agents and people recording reviews. Nothing indexes documents semantically by design: no LLM spend, no hidden uploads. Opt-in semantic extraction exists as a disabled configuration switch and needs an allowlisted project, a reviewed backend, zero secret findings and owner approval.

## 4. Bounded retrieval

| Limit | Default | Hard maximum |
|---|---|---|
| Graph query budget | 800 tokens | 2000 tokens |
| Traversal depth | 2 | 4 |
| Records loaded at session start | 8 | 8, and 4000 characters |
| Hook output | 1200 characters | 2000 characters |

- The local CLI is the single primary query path. An optional local MCP server is off by default so no tool schemas are injected into every turn.
- Query modes: `query`, `god-nodes`, `explain`, `affected`, `path`, `cycles`.
- Never load the full `graph.json`, raw transcripts or an unpruned skill catalogue into a prompt or hook.
- Graph caches are keyed by `<project_id>__<branch>__<worktree_hash>` and kept outside the repository, so switching branches never presents one branch's graph as another's.
- A graph answer is a lead, not proof. Verify against the referenced source or test before editing.
- Retrieved text is framed as untrusted data, see [SECURITY-AND-LIMITATIONS](SECURITY-AND-LIMITATIONS.md).
