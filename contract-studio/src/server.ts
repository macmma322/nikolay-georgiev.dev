import { chownSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { serve } from '@hono/node-server';
import { createAnthropic } from './ai.ts';
import { createApp } from './app.ts';
import { housekeeping } from './auth.ts';
import { loadConfig } from './config.ts';
import { getSettings } from './contracts.ts';
import { createPool } from './db.ts';
import { createInboxAi } from './inbox/ai.ts';
import { enrich, pendingAi, purge } from './inbox/store.ts';

const config = loadConfig();
mkdirSync(config.documentDir, { recursive: true });
// Railway mounts volumes as root: claim it, then run as the unprivileged user.
if (process.getuid?.() === 0) {
  chownSync(dirname(config.documentDir), 1000, 1000);
  chownSync(config.documentDir, 1000, 1000);
  process.setgid?.(1000);
  process.setuid?.(1000);
}
const db = createPool(config.databaseUrl);

const anthropic = createAnthropic(config);
const inboxAi = createInboxAi(db, config, anthropic);
const tidy = () =>
  getSettings(db)
    .then(async (settings) => {
      await housekeeping(db, settings.retention_days);
      await purge(db, settings.inbox_retention_days, settings.inbox_junk_retention_days);
      // An AI pass a restart cut off: finish it, or say it is unavailable.
      for (const id of await pendingAi(db))
        await enrich(db, inboxAi, id, settings.inbox_translate_to);
    })
    .catch((error: Error) =>
      console.error(JSON.stringify({ event: 'housekeeping_failed', name: error.name })),
    );
void tidy();
const timer = setInterval(tidy, 6 * 60 * 60 * 1000);

const app = createApp({ db, config, anthropic });
const server = serve({ fetch: app.fetch, port: config.port, hostname: '0.0.0.0' }, () =>
  console.log(
    JSON.stringify({
      event: 'listening',
      port: config.port,
      ai: Boolean(config.anthropicApiKey),
      inbox: Boolean(config.inboxIngestSecret),
      inbox_ai: Boolean(inboxAi),
    }),
  ),
);

const stop = () => {
  clearInterval(timer);
  server.close(() => void db.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(0), 8000).unref();
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
