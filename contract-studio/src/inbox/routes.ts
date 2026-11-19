// HTTP for the website inbox: one signed door for the mail agent, outside the
// session wall, and the moderation pages inside it.
import type { Context, Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import { RateLimiter } from '../auth.ts';
import { BASE, type Config } from '../config.ts';
import { getSettings, Rejected } from '../contracts.ts';
import type { Db } from '../db.ts';
import * as v from '../views.ts';
import { Unavailable, type InboxAi } from './ai.ts';
import {
  ACTIONS,
  deleteMessage,
  enrich,
  eventsFor,
  getMessage,
  ingest,
  ingestPayload,
  languagesSeen,
  listMessages,
  listQuery,
  markOpened,
  moderate,
  translate,
  translationsFor,
  verifySignature,
  viewCounts,
} from './store.ts';
import { listView, messageView } from './views.ts';

export const INGEST_PATH = '/ingest/contact';
type Deps = { db: Db; config: Config; ai: InboxAi | null };

// The AI pass runs after the mail agent has its answer. Tests wait on this.
const background = new Set<Promise<void>>();
export const settled = () => Promise.all([...background]);
const later = (work: Promise<void>) => {
  const tracked = work
    .catch((error: Error) =>
      console.error(JSON.stringify({ event: 'inbox_enrich_failed', name: error.name })),
    )
    .finally(() => background.delete(tracked));
  background.add(tracked);
};

/** Before the proxy-secret wall: the mail agent calls this service directly. */
export function mountIngest(app: Hono<any>, { db, config, ai }: Deps) {
  const limiter = new RateLimiter(config.inboxIngestPerHour, 60 * 60 * 1000);
  app.post(
    INGEST_PATH,
    bodyLimit({ maxSize: 64 * 1024, onError: (c) => c.text('Request too large', 413) }),
    async (c) => {
      const body = await c.req.text();
      // Anything that is not the mail agent sees what the rest of this host
      // shows a stranger: a 404. That includes the feature being switched off.
      if (
        !verifySignature(
          config.inboxIngestSecret,
          c.req.header('x-inbox-timestamp') ?? '',
          body,
          c.req.header('x-inbox-signature') ?? '',
        )
      )
        return c.html(v.notFound(), 404);
      if (!limiter.allow('all')) return c.json({ ok: false, error: 'rate' }, 429);
      let json: unknown;
      try {
        json = JSON.parse(body);
      } catch {
        return c.json({ ok: false, error: 'invalid' }, 400);
      }
      const payload = ingestPayload.safeParse(json);
      if (!payload.success) return c.json({ ok: false, error: 'invalid' }, 422);
      const stored = await ingest(db, payload.data, Boolean(ai));
      // No names, addresses or text in the log: outcome and routing only.
      console.log(
        JSON.stringify({
          event: 'inbox_ingest',
          reference: payload.data.reference,
          duplicate: stored.duplicate,
          status: stored.status,
        }),
      );
      if (stored.id && ai) {
        const id = stored.id;
        later(getSettings(db).then((s) => enrich(db, ai, id, s.inbox_translate_to)));
      }
      return c.json({ ok: true, duplicate: stored.duplicate });
    },
  );
}

type Helpers = {
  ctx: (c: Context) => { notice?: string | undefined; error?: string | undefined; home: string };
  form: (c: Context) => Promise<Record<string, string>>;
  clientIp: (c: Context) => string | null;
};

const UUID = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
const NOTICE: Record<string, string> = {
  mark_safe: 'Marked safe and moved to the inbox',
  mark_spam: 'Marked as spam',
  quarantine: 'Quarantined',
  restore: 'Restored',
  archive: 'Archived',
  reclassify: 'The checks ran again',
  set_category: 'Category set',
  mark_read: 'Marked read',
  mark_unread: 'Marked unread',
};

/** After the session wall (app.ts): every route here has a signed-in admin and a checked Origin. */
export function mountInbox(app: Hono<any>, { db, ai }: Deps, h: Helpers) {
  const one = `${BASE}/inbox/:id{${UUID}}`;
  const back = (id: string, notice: string) =>
    `${BASE}/inbox/${id}?notice=${encodeURIComponent(notice)}`;

  app.get(`${BASE}/inbox`, async (c) => {
    const query = listQuery.parse(c.req.query());
    const [{ rows, more }, counts, languages] = await Promise.all([
      listMessages(db, query),
      viewCounts(db),
      languagesSeen(db),
    ]);
    return c.html(
      v.page('Inbox', 'inbox', listView(query, rows, more, counts, languages), h.ctx(c), true),
    );
  });

  app.get(one, async (c) => {
    const id = c.req.param('id')!;
    const message = await getMessage(db, id);
    if (!message) return c.notFound();
    await markOpened(db, id);
    const [translations, events, settings] = await Promise.all([
      translationsFor(db, id),
      eventsFor(db, id),
      getSettings(db),
    ]);
    const show = z
      .enum(['both', 'original', 'translation'])
      .catch('both')
      .parse(c.req.query('show'));
    return c.html(
      v.page(
        message.name,
        'inbox',
        messageView(message, translations, events, {
          show,
          aiEnabled: Boolean(ai),
          translateTo: settings.inbox_translate_to,
        }),
        h.ctx(c),
        true,
      ),
    );
  });

  app.post(`${one}/action`, async (c) => {
    const id = c.req.param('id')!;
    const body = await h.form(c);
    const action = z.enum(ACTIONS).parse(body['action']);
    const message = await moderate(db, id, action, { category: body['category'] }, h.clientIp(c));
    if (!message) return c.notFound();
    if (action === 'reclassify' && ai) {
      // The admin asked and is waiting: run the second opinion now, not later.
      await db.query("update inbox_messages set ai_state = 'pending' where id = $1", [id]);
      await enrich(db, ai, id, (await getSettings(db)).inbox_translate_to);
    }
    // Unread again means back to the list; anything else stays on the message.
    return c.redirect(
      action === 'mark_unread'
        ? `${BASE}/inbox?notice=${encodeURIComponent(NOTICE[action]!)}`
        : back(id, NOTICE[action]!),
      303,
    );
  });

  app.post(`${one}/translate`, async (c) => {
    const id = c.req.param('id')!;
    const to = z.enum(['bg', 'en']).parse((await h.form(c))['to']);
    const message = await getMessage(db, id);
    if (!message) return c.notFound();
    if (!ai) throw new Rejected('Translation is off: INBOX_AI is not enabled.', 409);
    try {
      await translate(db, ai, message, to);
    } catch (error) {
      // Said plainly, never dressed up as a translation.
      const note = error instanceof Unavailable ? error.message : 'The translation failed.';
      return c.redirect(
        `${BASE}/inbox/${id}?error=${encodeURIComponent(`No translation was made. ${note}`)}`,
        303,
      );
    }
    return c.redirect(back(id, 'Translated. The original stays the message.'), 303);
  });

  app.post(`${one}/delete`, async (c) => {
    const id = c.req.param('id')!;
    z.object({ confirm: z.literal('on') }).parse(await h.form(c));
    if (!(await deleteMessage(db, id, h.clientIp(c)))) return c.notFound();
    return c.redirect(`${BASE}/inbox?notice=${encodeURIComponent('Message deleted')}`, 303);
  });
}
