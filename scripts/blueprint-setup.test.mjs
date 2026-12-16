// Checks every combination the setup page can produce, then runs the generated
// commands in throwaway folders against the mirrored Blueprint (no network: the
// clone step is replaced by a copy of blueprint/).
//   npm run test:blueprint
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import {
  AGENTS,
  LEVELS,
  PROFILES,
  PROFILE_SECTIONS,
  SCOPES,
  SYSTEMS,
  buildSetup,
  normalize,
} from '../src/data/blueprint-setup.ts';

const root = resolve(import.meta.dirname, '..');
const mirror = JSON.parse(readFileSync(join(root, 'scripts', 'blueprint-mirror.json'), 'utf8'));
const source = {
  repo: 'https://github.com/macmma322/engineering-blueprint',
  commit: mirror.commit,
  release: 'v2.0.0',
};
const windows = process.platform === 'win32';
const BASH = windows ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';

const combos = AGENTS.flatMap((agent) =>
  SYSTEMS.flatMap((os) =>
    SCOPES.flatMap((scope) => LEVELS.map((level) => ({ agent, os, scope, level }))),
  ),
);

test('every combination gives a complete, safe, pinned setup in both languages', () => {
  for (const combo of combos) {
    for (const lang of ['en', 'bg']) {
      const { prompt, markdown, steps } = buildSetup(
        { ...combo, lang, profiles: PROFILES },
        source,
      );
      const where = JSON.stringify({ ...combo, lang });
      assert.doesNotMatch(prompt + markdown, /\{\w+\}|undefined|\[object/, where);
      assert.ok(prompt.includes(mirror.commit), where);
      assert.ok(
        steps.every((s) => s.code.trim()),
        where,
      );
      // Nothing a setup must never do by itself appears as a command.
      const code = steps.map((s) => s.code).join('\n');
      assert.doesNotMatch(
        code,
        /bypass|dangerously|curl|irm|iex|npm |Invoke-|rm -|Remove-Item|sudo|\| *sh/i,
        where,
      );
      const isPs = steps.some((s) => s.kind === 'powershell');
      assert.equal(isPs, combo.os === 'windows', where);
    }
  }
});

test('a personal default is always the core level', () => {
  const s = normalize({ scope: 'personal', level: 'advanced', profiles: ['game'] });
  assert.equal(s.level, 'core');
  assert.deepEqual(s.profiles, ['general']);
});

test('every profile section exists in PROFILES.md', () => {
  const text = readFileSync(join(root, 'blueprint', 'PROFILES.md'), 'utf8');
  for (const heading of Object.values(PROFILE_SECTIONS).flat()) {
    assert.match(text, new RegExp(`^###? ${heading}\\r?$`, 'm'), heading);
  }
});

function run(kind, code, cwd, home) {
  const env = { ...process.env, HOME: home.replaceAll('\\', '/'), USERPROFILE: home };
  if (kind === 'sh') {
    return execFileSync(BASH, ['-e', '-c', code], { cwd, env, stdio: 'pipe' });
  }
  // $HOME is fixed by the PowerShell host, so the sandbox path replaces it here only.
  const script = join(home, 'step.ps1');
  writeFileSync(script, `$ErrorActionPreference = 'Stop'\n${code.replaceAll('$HOME', home)}\n`);
  return execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script], {
    cwd,
    env,
    stdio: 'pipe',
  });
}

const rules = readFileSync(join(root, 'blueprint', 'CLAUDE.md'), 'utf8');

for (const os of windows ? ['linux', 'windows'] : ['linux']) {
  test(`the ${os} commands place the files and keep existing ones`, { timeout: 300_000 }, () => {
    for (const agent of AGENTS) {
      for (const scope of SCOPES) {
        const { steps } = buildSetup({ agent, os, scope, level: 'standard' }, source);
        const dir = mkdtempSync(join(tmpdir(), 'blueprint-setup-'));
        try {
          const home = join(dir, 'home');
          const project = join(dir, 'project');
          mkdirSync(home);
          mkdirSync(project);
          cpSync(join(root, 'blueprint'), join(dir, 'engineering-blueprint'), { recursive: true });
          const apply = () => {
            // As "Copy commands" gives them: one block, one folder.
            const copy = steps.filter((s) => s.id === 'rules' || s.id === 'profiles');
            run(copy[0].kind, copy.map((s) => s.code).join('\n\n'), project, home);
          };
          apply();
          const added = steps.at(-1).code.split('\n');
          const path = (f) => (f.startsWith('~/') ? join(home, f.slice(2)) : join(project, f));
          for (const f of added) assert.ok(existsSync(path(f)), `${agent}/${scope}: ${f} missing`);
          const target = path(added[0]);
          assert.equal(readFileSync(target, 'utf8'), rules, `${agent}/${scope}: wrong content`);
          if (agent === 'all' && scope === 'new') {
            const pointer = readFileSync(join(project, 'CLAUDE.md'), 'utf8');
            assert.match(pointer, /^@AGENTS\.md\r?\n$/, 'the import needs a real line end');
          }
          // A second run must keep what is there.
          writeFileSync(target, 'mine');
          apply();
          assert.equal(readFileSync(target, 'utf8'), 'mine', `${agent}/${scope}: overwritten`);
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
      }
    }
  });
}
