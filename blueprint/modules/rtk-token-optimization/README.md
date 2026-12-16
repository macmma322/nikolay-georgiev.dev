# RTK Token Optimization (`rtk-oss` — Apache-2.0)

Status: **OPTIONAL PROJECT-SCOPED WORKFLOW FOR REVIEWED HARDENED BUILDS**. The upstream v1.3.0 binary is reference evidence. Global hooks require owner approval.

---

## 1. Upstream Provenance & Licensing

| Distribution | License | Scope | Admission Decision |
|---|---|---|---|
| **`rtk-oss`** (`--no-default-features`) | **Apache-2.0** | Pure open-source CLI + hook core; zero BUSL-1.1 code | **Hardened build preferred after local qualification** |
| `rtk` (default build) | Apache-2.0 + BUSL-1.1 (`rtk-engine` Additional Use Grant) | Links proprietary compression engine | Not needed while `rtk-oss` covers workflows |
| `rtk-proxy` | BUSL-1.1 | Separate API proxy daemon | **REJECTED** (no credential/API proxying authorized) |
| RTK Pro | Commercial paid | Paid tier | **REJECTED** (zero-additional-expenditure policy) |

### Pinned Release (Verified 2026-12-08)
- **Repository**: `https://github.com/rtk-ai/rtk`
- **Pinned Stable Tag**: `v1.3.0` (published `2026-11-30`)
- **Windows x86_64 archive**: `rtk-oss-x86_64-pc-windows-msvc.zip` (`5,935,452` bytes)
  - Official `checksums.txt` SHA-256: `dafffdafcaf7213a5ce125e5d1ffe17207ce93bbb7b69214199b0bef11dc1341`
  - Extracted `rtk.exe` SHA-256: `32f472f466b792232e763e420d3f8d07e82256ce4cf5aef7d832bc07be3a06ec`
- **Linux x86_64 archive**: `rtk-oss-x86_64-unknown-linux-musl.tar.gz` (`6,200,491` bytes, verify against release `checksums.txt` before extraction)

---

## 2. Security & Dependency Audit Summary

### Verified Pass Controls
1. **Permission Boundary Preservation**: Tested `rtk rewrite` with an isolated Claude settings file (`CLAUDE_CONFIG_DIR`) containing explicit `deny`, `ask`, and `allow` rules:
   - `allow` match (`git status`) → exit `0` (`rtk git status`)
   - `deny` match (`git push --force origin main`) → exit `2` (empty stdout; defers to host deny)
   - Compound chain containing `deny` (`git status && rm -rf /tmp/foo`) → exit `2` (entire chain denied)
   - `ask` match (`git reset --hard HEAD~1`) → exit `1` (no rewrite; unchanged command handed to host approval)
   - Unmatched command (`git log -n 5`) → exit `3` (rewrite printed; host approval still required)
   - Command substitution (`echo $(whoami)`) → exit `1` (never rewritten)
2. **Exit-Code Preservation**: Verified exact exit code passthrough on `0`, `1`, and `42` (`rtk proxy`), plus `rc=1` on failing test runs and `tsc` errors.
3. **Telemetry & Network Hygiene**:
   - `[telemetry] enabled = false` by default and GDPR explicit consent (`consent_given = Some(true)`) required in `src/core/telemetry.rs`.
   - Enforce `RTK_TELEMETRY_DISABLED=1` in all provider environments and `enabled = false` in `config.toml`.
   - Never run `rtk-proxy`, external model delegation, community pipelines, or credential forwarding.
4. **Raw-Output Recoverability**: Default `[retriever] mode = "sqlite"` stores elided output locally (`rtk recall <hash> --full`) so agents recover complete diagnostics **without re-running state-changing commands**.

### Documented Findings & Mitigations
1. **Upstream `Cargo.lock` Advisories (OSV Audit of 345 crates in `v1.3.0`)**:
   - 6 transitive crates carry advisories in `v1.3.0`: `serde_json 1.0.154` (`RUSTSEC-2026-0649/0650/0659`), `chrono 0.4.45` (`RUSTSEC-2026-0543`), `cookie 0.18.2` (`GHSA-8wcq-xq25-7fhm`/`RUSTSEC-2026-0594`), `crossbeam-epoch 0.9.18` (`RUSTSEC-2026-0204`), `rustix 1.1.4` (`RUSTSEC-2026-0486`), `url 2.5.8` (`RUSTSEC-2026-0592`).
   - **Historical test constraint**: Restricted `rtk-oss` to trusted local developer CLI output only; keep network/telemetry/proxy disabled; upgrade once upstream ships a stable release updating these crates (or build `rtk-oss --no-default-features` locally with patched lockfile).
2. **Windows Native Caveats**:
   - `rtk ls` fails (`rc=1`) on native Windows PowerShell without POSIX `ls` on `PATH` — exclude `ls` in `config.toml` on Windows.
   - `rtk init -g --gemini` generates a `#!/bin/bash` wrapper (`rtk-hook-gemini.sh`) and is global-only; native Windows Gemini CLI requires a PowerShell/native command hook or Git Bash, and `-v --dry-run` prints `settings.json` contents (redact/remove plaintext secrets before running verbose dry-runs).
   - On Windows, `dirs::home_dir()` reads the OS profile unless `CLAUDE_CONFIG_DIR` is set.
3. **Diagnostic Truncation on Failing Tests**:
   - Observed `rtk test python <failing_test>` reduced `1,016 B → 196 B` and preserved `rc=1` + `skipped=1`, **but hid the assertion message and `UserWarning` behind `[full output: rtk recall <hash>]`**.
   - **Rule**: Never treat RTK's default `RTK.md` instruction ("Treat it as the complete result") as overriding engineering evidence rules. Always run `rtk recall <hash> --full` on any failure/warning/skip.

---

## 3. Evidence-Preservation Policy

### Approved for Compressed Output (Default)
- Routine `git status`, `git log`, `git branch`
- Large directory/file discovery (`find`, `rg`, `grep`)
- Routine passing builds and passing unit test runs (`cargo check`, passing `pytest`/`unittest`/`vitest`)

### Mandatory Raw / Unfiltered Output (Bypass or Authoritative Artifact)
Use `rtk bypass <cmd>`, `hooks.exclude_commands`, or capture authoritative raw logs directly for:
- Independent security reviews and dependency audits (`cargo audit`, `npm audit`, OSV scans)
- Final code reviews and merge/release verification
- Database migrations and infrastructure diffs
- Kernel or hardware qualification suites
- Incident investigation and reproducibility checks
- Any failed test, skipped-test audit, or warning-bearing run requiring full traceback diagnosis

> **Never re-run a state-changing command just to recover raw output.** Use `rtk recall <hash> --full` to retrieve the stored raw output from local SQLite, or capture raw output up front via `rtk bypass`.

---

## 4. Controlled Benchmark Evidence (2026-12-08, Read-Only Local Repos)

Measured across 14 read-only commands spanning a Next.js/TS app, a Rust+Python systems repo, a large Unity/docs game repo, and a Python governance repo (Windows 11, `rtk-oss 1.3.0`, isolated DB, telemetry disabled):

| Workload Category | Command | Exit Raw/RTK | Raw Bytes | RTK Bytes | Byte Reduction | Latency Raw → RTK |
|---|---|---:|---:|---:|---:|---:|
| Next.js / TS repo | `git status` | 0 / 0 | 1,957 B | 1,288 B | +34.2% | 396 ms → 710 ms |
| Next.js / TS repo | `git log -n 20` | 0 / 0 | 15,318 B | 6,728 B | +56.1% | 67 ms → 107 ms |
| Next.js / TS repo | `tsc --noEmit` (failing) | 1 / 1 | 245 B | 634 B | -158.8% (hint overhead) | — |
| Rust / Systems repo | `git status` | 0 / 0 | 278 B | 81 B | +70.9% | 89 ms → 187 ms |
| Rust / Systems repo | `git log -n 20` | 0 / 0 | 12,565 B | 3,093 B | +75.4% | 62 ms → 117 ms |
| Rust / Systems repo | `cargo check --workspace` | 0 / 0 | 712 B | 72 B | +89.9% | — |
| Large Unity/Docs repo | `find docs` (1,600+ files) | 0 / 0 | 100,580 B | 2,690 B | +97.3% | 66 ms → 118 ms |
| Large Unity/Docs repo | `git status` | 0 / 0 | 737 B | 397 B | +46.1% | 166 ms → 381 ms |
| Python Governance repo | `unittest` (9 passing tests) | 0 / 0 | 1,349 B | 125 B | +90.7% | 1,589 ms → 2,221 ms |
| Native Windows (caveat) | `ls` (without POSIX `ls`) | 0 / 1 | — | — | **FAILS (`rc=1`)** | Exclude on Windows |

- **Aggregate across 14 benchmarked commands**: `158,244 B → 26,261 B` (**83.4% raw byte reduction**).
- **`rtk gain` (excluding single 100 KB oversized output)**: `11.2K → 5.7K` estimated tokens (**49.4%**).
- **Important Interpretation**: Tool-output token reduction (`49%–83%`) is **not** equal to total session/billing reduction; system prompts, tool schemas, file reads, reasoning tokens, and user context remain unchanged.

---

## 5. Non-Duplication with Existing Framework Layers

| Layer | Responsibility | Does NOT Replace |
|---|---|---|
| **RTK (`rtk-oss`)** | Compresses noisy shell tool stdout/stderr before entering context | Code reading, architecture knowledge, prose style, model selection |
| **Graphify Knowledge System** | Persistent cross-session knowledge graph, decisions, session hooks | Shell output compression |
| **Caveman** | Concise agent-to-user and routine inter-agent prose | Raw CLI output filtering |
| **Ponytail Ultra** | Implementation simplicity and anti-overengineering | Runtime token compression |
| **Model Routing** | Role-to-model assignment (scouts vs implementers vs reviewers) | Tool output filtering |

---

## 6. Installation, Health Check & Rollback

### Hardened Project-Scoped Install

1. Review the pinned upstream source and dependency fixes. The hardened v1.3.0 build updates vulnerable dependencies to `serde_json 1.0.157`, `cookie 0.18.3`, `crossbeam-epoch 0.9.21`, `rustix 1.1.6`, and `url 2.5.9`.
2. Build the OSS variant with `--no-default-features` and the reviewed lockfile. Scan that exact lockfile and record the source revision, lockfile SHA-256, and binary SHA-256.
3. Place the verified binary in an isolated toolchain directory. Set `RTK_TELEMETRY_DISABLED=1` for the process and point it at the project-scoped configuration.
4. Verify exit codes and raw output on synthetic fixtures before composing a provider hook. Windows can use RTK for qualified Git commands and should keep native directory-listing commands.
5. The hook fragments use an absolute-path placeholder. Replace it with the path from the same qualification record and quote it for the provider's command shell. Compare that executable's SHA-256 with the record before enabling the hook. A version match alone provides no evidence of the patched build. Recheck the digest after replacing the binary. Use existing native commands if qualification fails.

### Health Checks

Run each check using the exact path verified for the hook. For PowerShell, use `Get-FileHash -Algorithm SHA256` for the digest and invoke the quoted executable with `&`.

```bash
RTK_BIN="/replace-with-reviewed-absolute-path/rtk"
sha256sum "$RTK_BIN"                # Compare with the recorded hardened binary digest
"$RTK_BIN" --version               # Expected rtk 1.3.0
"$RTK_BIN" telemetry status        # Verify telemetry is disabled
"$RTK_BIN" rewrite "git status"    # Verify the decision without executing the command
"$RTK_BIN" gain                    # Verify local SQLite tracking
```

### Rollback & Uninstall
- Project-scoped: remove the RTK entry from the provider configuration and preserve the other hooks.
- Global (if later approved): `rtk init -g --agent claude --uninstall` (or restore timestamped backup of `~/.claude/settings.json` / `~/.gemini/settings.json`), then delete the isolated `rtk` binary and local SQLite DB.
