// Deterministic verification and local-clone sync for the public blueprint/
// mirror. Never performs network fetches.
//
// Usage:
//   node scripts/blueprint-mirror.mjs --check
//   node scripts/blueprint-mirror.mjs --sync --source <path-to-clean-clone>
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const mirrorDir = join(root, 'blueprint');
const manifestPath = join(root, 'scripts', 'blueprint-mirror.json');
const EXPECTED_UPSTREAM = 'https://github.com/macmma322/engineering-blueprint';
const REQUIRED_FILES = ['CLAUDE.md', 'LICENSE', 'README.md'];
const SHA_RE = /^[0-9a-f]{40}$/;
const RAW_CLAUDE_URL = `${EXPECTED_UPSTREAM.replace('github.com', 'raw.githubusercontent.com')}/main/CLAUDE.md`;
const REQUIRED_QUICK_START = [
  `[ -e CLAUDE.md ] || curl -fsSL ${RAW_CLAUDE_URL} -o CLAUDE.md`,
  `if (-not (Test-Path CLAUDE.md)) { Invoke-WebRequest ${RAW_CLAUDE_URL} -OutFile CLAUDE.md }`,
];

const toPosix = (p) => p.split('\\').join('/');
const normalizeLf = (buf) => Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function listMirrorFiles(dir, failures) {
  const found = [];
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = toPosix(relative(mirrorDir, full));
    if (entry.isSymbolicLink()) failures.push(`unexpected symlink in mirror: blueprint/${rel}`);
    else if (entry.isDirectory()) found.push(...listMirrorFiles(full, failures));
    else if (entry.isFile()) found.push(rel);
  }
  return found.sort();
}

function validateRequiredContents(getText, failures) {
  for (const req of REQUIRED_FILES) {
    const text = getText(req);
    if (text === null) {
      failures.push(`required mirror file missing: blueprint/${req}`);
      continue;
    }
    if (req === 'LICENSE') {
      if (!text.includes('MIT License') || !text.includes('Nikolay Georgiev'))
        failures.push('blueprint/LICENSE is missing MIT License or copyright notice');
    } else if (req === 'CLAUDE.md') {
      if (!text.startsWith('# CLAUDE.md — Engineering Blueprint'))
        failures.push(
          'blueprint/CLAUDE.md does not start with the expected Engineering Blueprint H1',
        );
    } else if (req === 'README.md') {
      for (const cmd of REQUIRED_QUICK_START) {
        if (!text.includes(cmd))
          failures.push(`blueprint/README.md is missing quick-start command: ${cmd}`);
      }
    }
  }
}

function runGit(cwd, args, encoding) {
  return execFileSync('git', args, {
    cwd,
    encoding,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function syncFromLocalClone(sourceArg) {
  if (!sourceArg || /^[a-z]+:\/\//i.test(sourceArg)) {
    console.error('blueprint-mirror: --source must be a local path to a reviewed git clone');
    process.exit(1);
  }
  const sourceDir = resolve(sourceArg);
  if (!existsSync(join(sourceDir, '.git'))) {
    console.error(`blueprint-mirror: ${sourceDir} is not a git repository`);
    process.exit(1);
  }
  const dirty = runGit(sourceDir, ['status', '--porcelain'], 'utf8').trim();
  if (dirty) {
    console.error('blueprint-mirror: refusing to sync from a dirty upstream checkout');
    process.exit(1);
  }
  const commit = runGit(sourceDir, ['rev-parse', 'HEAD'], 'utf8').trim();
  if (!SHA_RE.test(commit)) {
    console.error(`blueprint-mirror: invalid commit SHA "${commit}"`);
    process.exit(1);
  }
  const tracked = runGit(sourceDir, ['-c', 'core.quotepath=false', 'ls-files', '-z'], 'utf8')
    .split('\0')
    .filter(Boolean)
    .filter((rel) => !rel.split('/').some((seg) => seg.startsWith('.')))
    .sort();
  if (tracked.length === 0) {
    console.error('blueprint-mirror: upstream repository has no public tracked files');
    process.exit(1);
  }

  // Stage and validate everything in memory before modifying blueprint/.
  /** @type {Map<string, Buffer>} */
  const staged = new Map();
  /** @type {Record<string, string>} */
  const files = {};
  for (const rel of tracked) {
    const raw = runGit(sourceDir, ['show', `${commit}:${rel}`]);
    const normalized = normalizeLf(raw);
    staged.set(rel, normalized);
    files[rel] = sha256(normalized);
  }

  const preflightFailures = [];
  validateRequiredContents(
    (req) => (staged.has(req) ? staged.get(req).toString('utf8') : null),
    preflightFailures,
  );
  if (preflightFailures.length > 0) {
    console.error(
      `blueprint-mirror: refusing to sync invalid source (${preflightFailures.length} problem(s))\n  ${preflightFailures.join('\n  ')}`,
    );
    process.exit(1);
  }

  rmSync(mirrorDir, { recursive: true, force: true });
  mkdirSync(mirrorDir, { recursive: true });
  for (const [rel, buf] of staged) {
    const dest = join(mirrorDir, ...rel.split('/'));
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, buf);
  }

  const manifest = {
    upstream: EXPECTED_UPSTREAM,
    commit,
    license: 'MIT',
    files,
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(
    `blueprint-mirror: synced ${Object.keys(files).length} files from ${EXPECTED_UPSTREAM}@${commit.slice(0, 12)}`,
  );
}

function verifyMirror() {
  const failures = [];
  if (!existsSync(manifestPath)) {
    console.error('blueprint-mirror: missing scripts/blueprint-mirror.json');
    process.exit(1);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  if (manifest.upstream !== EXPECTED_UPSTREAM)
    failures.push(`unexpected upstream "${manifest.upstream}" (expected ${EXPECTED_UPSTREAM})`);
  if (typeof manifest.commit !== 'string' || !SHA_RE.test(manifest.commit))
    failures.push(`invalid pinned commit SHA "${manifest.commit}"`);
  if (manifest.license !== 'MIT') failures.push(`unexpected license "${manifest.license}"`);

  const expectedFiles = Object.keys(manifest.files ?? {}).sort();
  if (expectedFiles.length === 0) failures.push('manifest lists no mirrored files');
  for (const req of REQUIRED_FILES) {
    if (!expectedFiles.includes(req))
      failures.push(`manifest is missing required file entry: ${req}`);
  }
  const actualFiles = listMirrorFiles(mirrorDir, failures);

  for (const rel of expectedFiles) {
    if (!actualFiles.includes(rel)) {
      failures.push(`missing mirrored file: blueprint/${rel}`);
      continue;
    }
    const content = normalizeLf(readFileSync(join(mirrorDir, ...rel.split('/'))));
    const digest = sha256(content);
    if (digest !== manifest.files[rel])
      failures.push(
        `hash mismatch for blueprint/${rel} (expected ${manifest.files[rel].slice(0, 12)}, got ${digest.slice(0, 12)})`,
      );
  }
  for (const rel of actualFiles) {
    if (!expectedFiles.includes(rel))
      failures.push(`unexpected unpinned file in mirror: blueprint/${rel}`);
  }

  validateRequiredContents((req) => {
    const file = join(mirrorDir, ...req.split('/'));
    return existsSync(file) ? readFileSync(file, 'utf8') : null;
  }, failures);

  if (failures.length > 0) {
    console.error(`blueprint-mirror: ${failures.length} problem(s)\n  ${failures.join('\n  ')}`);
    process.exit(1);
  }
  console.log(
    `blueprint-mirror: ${expectedFiles.length} files verified against ${manifest.upstream}@${manifest.commit.slice(0, 12)} (MIT)`,
  );
}

const args = process.argv.slice(2);
if (args.length === 0 || (args.length === 1 && args[0] === '--check')) {
  verifyMirror();
} else if (args.length === 3 && args[0] === '--sync' && args[1] === '--source' && args[2]) {
  syncFromLocalClone(args[2]);
  verifyMirror();
} else {
  console.error('Usage: node scripts/blueprint-mirror.mjs [--check | --sync --source <dir>]');
  process.exit(1);
}
