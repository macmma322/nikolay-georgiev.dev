// Starts a throwaway PostgreSQL (real server binaries, no Docker, no contact
// with any other database on this machine) and runs the suite against it.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import EmbeddedPostgres from 'embedded-postgres';

export async function startPostgres(port) {
  const databaseDir = mkdtempSync(join(tmpdir(), 'studio-pg-'));
  const server = new EmbeddedPostgres({
    databaseDir,
    user: 'postgres',
    password: 'test-only',
    port,
    persistent: false,
    // Production is UTF8. Left alone, initdb takes the machine's code page
    // (WIN1251 here), which cannot store "ü" and fails on any German fixture.
    initdbFlags: ['--encoding=UTF8'],
    onLog: () => {},
    onError: () => {},
  });
  await server.initialise();
  await server.start();
  return {
    url: `postgres://postgres:test-only@127.0.0.1:${port}/postgres`,
    stop: async () => {
      await server.stop();
      try {
        rmSync(databaseDir, { recursive: true, force: true, maxRetries: 5 });
      } catch {
        // Windows can hold the folder a moment longer (EBUSY). A leftover temp
        // folder must not turn a passing run into a failing exit code.
      }
    },
  };
}

if (fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  // Below 49152: Windows reserves blocks of the dynamic range (Hyper-V, WinNAT). 15432 is a common local tunnel port.
  const pg = await startPostgres(Number(process.env.TEST_PG_PORT ?? 25432));
  const child = spawn(
    process.execPath,
    ['--test', '--test-concurrency=4', ...process.argv.slice(2), 'tests/*.test.ts'],
    { stdio: 'inherit', env: { ...process.env, TEST_PG_URL: pg.url } },
  );
  const code = await new Promise((resolve) => child.on('close', resolve));
  await pg.stop();
  process.exit(code ?? 1);
}
