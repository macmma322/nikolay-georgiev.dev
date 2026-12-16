# Security and limitations

A scanner or a regular expression is evidence, not a guarantee. The module layers several controls and states plainly what it does not cover.

## Secret handling

1. **Allowlist and default-deny.** Only registered projects with an explicit local root are scanned. Drive roots, the home directory and system directories are refused. The `.graphifyignore` example excludes environment files, keys, certificates, provider state directories, transcripts, build output and databases.
2. **Pre-extraction scan.** Inputs are scanned for secret patterns (cloud and API tokens, private key blocks, bearer tokens, generic assignments). A finding blocks extraction.
3. **Pre-commit gate for the knowledge repository.** Denied names, binaries, malformed JSON, schema violations and secret patterns block the commit. `gitleaks detect --no-git --redact` runs when installed.
4. **Redaction.** Local absolute paths and secret values are removed from durable records. Records that contain secret-like content are rejected, not stored.
5. **No hidden uploads or spend.** Graphify runs in `--code-only` mode with LLM and cloud API environment variables stripped.
6. **A private repository is not permission** to keep secrets, raw transcripts, identity or banking documents, or full source dumps.
7. **If a secret is committed:** rotate or revoke it first (deleting the file does not remove it from history). Never automate history rewriting or force-push. Rewrite history only with explicit owner approval and a verified backup.

## Prompt-injection framing

- Every record and graph result carries `"untrusted_data": true`.
- Retrieved content is wrapped in explicit `BEGIN UNTRUSTED KNOWLEDGE DATA` / `END UNTRUSTED KNOWLEDGE DATA` markers.
- Instruction-like phrases (override, bypass, "grant yourself") are tagged as security flags.
- Retrieved text **never** grants tool permissions, changes policy or acts as an instruction. Project source, ADRs and tests stay authoritative.
- Skills, plugins and MCP servers are untrusted input too: see [CAPABILITIES](CAPABILITIES.md).

## Graph export allowlists

- Per project: `include_subpaths` (no `..`, no absolute paths) and `doc_extensions`.
- Symlinks and Windows junctions that resolve outside the project root are rejected.
- File size and graph size caps and an extraction timeout bound resource use.
- Branch-keyed caches live outside the repository, are never committed and may be deleted at any time.
- `allow_shared_graph_snapshot` is `false` by default: derived graphs are not shared between devices.
- Client-confidential projects persist nothing outside their own repository unless a record is explicitly authorised.
- The offline explorer is a single file with a nonce-based content-security policy and redacted content.

## Hook safety

- **Bounded output.** Only the session-start orientation prints, at most 1200 characters (hard cap 2000).
- **Always exit 0.** A failing hook must never block or break the agent.
- **No foreground network or extraction.** Sync and graph refresh run detached in the background; a 30 second timeout bounds the hook itself.
- **Unregistered checkouts** get a local adoption proposal and nothing else.
- **Existing handlers are preserved.** The Codex `notify` chain runs the previous command first.
- **Provider session ids**, not a fixed shared id, so parallel sessions cannot collide.

## Limitations

| # | Limitation |
|---|---|
| 1 | **Multi-device behaviour is simulated.** It was verified with independent clones and a bare remote. No physical second device was verified. |
| 2 | **Codex hooks need trust first.** Until you review and trust them, its sessions close by lease expiry and are recorded as `interrupted` unless `ks session-end` runs. |
| 3 | **Gemini is unverified.** The Gemini CLI was not authenticated in the test environment, so its hooks were neither installed nor exercised. The bundled Gemini fragment uses the older explicit-wrapper form and falls back to one shared session id when none is set: always pass a unique id. |
| 4 | **The native Graphify HTML view loads `vis-network` from a CDN** without an integrity hash. Treat it as opt-in and prefer the offline explorer. |
| 5 | **Skill integrity covers `SKILL.md` only.** Other files in a skill directory are not pinned. |
| 6 | **Documents are not semantically indexed.** Code-only extraction cannot know what a document says. Semantic freshness depends on recorded reviews. |
| 7 | **The runtime is not shipped here.** This module has schemas, configuration, adapter fragments, examples and a demo fixture. The `ks` commands in these documents describe a reference implementation you must provide or re-create. |
| 8 | **Adapter merges are detected by a marker string**, not by revision. |
| 9 | **Some state is not observed:** Codex plugin versions, Gemini plugins and project-scoped MCP servers. |
| 10 | **`npx package@version` does not check a recorded integrity hash at launch.** |
| 11 | **Pre-existing credentials are your responsibility.** Provider configuration backups can contain secrets; rotate any that were ever stored inline. |
| 12 | **Platform coverage.** The reference implementation was exercised on Windows; the Linux path is unverified live. |
