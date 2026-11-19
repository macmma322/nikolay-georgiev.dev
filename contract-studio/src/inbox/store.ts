// The website inbox: receiving a forwarded enquiry, screening it, and every
// moderation step afterwards. Nothing here deletes a message because of how it
// was classified; rows go by retention (purge) or an explicit delete only.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { audit, many, one, tx, type Db, type Queryable } from '../db.ts';
import { mask, merge, restore, Unavailable, type InboxAi } from './ai.ts';
import {
  CATEGORIES,
  classifySafe,
  ordinaryCategory,
  UNWANTED,
  type Category,
  type Classification,
  type Risk,
} from './classify.ts';
import { detectLanguage, type Detected } from './language.ts';

export const STATUSES = ['inbox', 'review', 'quarantine', 'spam', 'archived'] as const;
export type Status = (typeof STATUSES)[number];

const line = (max: number) => z.string().trim().min(1).max(max);
const prose = (max: number) => z.string().max(max);
const HELP = ['planning', 'build', 'improve', 'integrate', 'problem', 'architecture'] as const;
const STAGES = ['idea', 'requirements', 'ready', 'building', 'existing', 'problem'] as const;

// Exactly what mail-agent/inbox.mjs sends: the enquiry as its validator cleaned
// it (mail-agent/enquiry.mjs), plus what the endpoint observed. Strict, so a
// field this code does not know is refused rather than stored.
export const ingestPayload = z.strictObject({
  v: z.literal(1),
  reference: z.string().regex(/^NG-[A-Z0-9]{6}$/),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9-]{16,64}$/),
  enquiry: z.strictObject({
    category: z.enum(['general', 'project', 'opportunity', 'other']),
    locale: z.enum(['en', 'bg']),
    name: line(100),
    // The form endpoint's own rule (mail-agent/enquiry.mjs), checked again here.
    email: line(254).regex(/^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/u),
    message: prose(4000).optional(),
    company: line(150).optional(),
    role: line(150).optional(),
    url: z.string().max(500).optional(),
    followUp: z.enum(['email', 'call', 'either']).optional(),
    objective: prose(4000).optional(),
    help: z.array(z.enum(HELP)).max(HELP.length).optional(),
    helpNote: prose(500).optional(),
    stage: z.enum(STAGES).optional(),
    meeting: prose(2000).optional(),
    intent: z.enum(['message', 'consultation']).optional(),
  }),
  signals: z.strictObject({
    trap: z.enum(['honeypot', 'fast']).nullable(),
    fillMs: z.number().int().min(0).max(86_400_000).nullable(),
    clientHits: z.number().int().min(0).max(100_000),
    emailed: z.boolean(),
  }),
});
export type IngestPayload = z.infer<typeof ingestPayload>;

export type MessageRow = {
  id: string;
  reference: string;
  idempotency_key: string;
  received_at: Date;
  kind: IngestPayload['enquiry']['category'];
  locale: 'en' | 'bg';
  name: string;
  email: string;
  fields: IngestPayload['enquiry'];
  body: string;
  signals: IngestPayload['signals'];
  emailed: boolean;
  language: string;
  language_confidence: number;
  language_mixed: string[];
  category: Category;
  risk_level: Risk;
  classification_original: Classification;
  classification: Classification;
  ai_state: 'off' | 'pending' | 'done' | 'unavailable';
  ai_note: string | null;
  status: Status;
  previous_status: Status | null;
  marked_safe_at: Date | null;
  read_at: Date | null;
};

// ------------------------------------------------------------ signing ----

export const sign = (secret: string, timestamp: string, body: string) =>
  createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');

/** The mail agent's signature over the exact bytes, within five minutes either way. */
export function verifySignature(
  secret: string,
  timestamp: string,
  body: string,
  signature: string,
  now = Date.now(),
) {
  if (!secret || !/^\d{10,16}$/.test(timestamp) || !/^[0-9a-f]{64}$/.test(signature)) return false;
  if (Math.abs(now - Number(timestamp)) > 5 * 60_000) return false;
  return timingSafeEqual(
    Buffer.from(sign(secret, timestamp, body), 'hex'),
    Buffer.from(signature, 'hex'),
  );
}

// ------------------------------------------------------------- ingest ----

/** The sender's own prose: what is screened, searched and translated. */
export const bodyOf = (enquiry: IngestPayload['enquiry']) =>
  [enquiry.message, enquiry.objective, enquiry.helpNote, enquiry.meeting]
    .filter((part) => part?.trim())
    .join('\n\n');

const fingerprint = (body: string) =>
  createHash('sha256').update(body.toLowerCase().replace(/\s+/g, ' ').trim()).digest('hex');

const statusFor = (risk: Risk): Status =>
  risk === 'critical' ? 'quarantine' : risk === 'high' || risk === 'unknown' ? 'review' : 'inbox';
const RANK: Record<Status, number> = { inbox: 0, review: 1, quarantine: 2, spam: 0, archived: 0 };

const languageOf = (body: string): Detected => {
  try {
    return detectLanguage(body);
  } catch {
    return { language: 'und', confidence: 0, low_confidence: true, mixed: [] };
  }
};

async function screen(db: Queryable, message: Pick<MessageRow, 'fields' | 'signals'>, self = '') {
  const enquiry = message.fields;
  const body = bodyOf(enquiry);
  // ponytail: counted before the insert, so two identical messages arriving in
  // the same instant can both see zero. The next one sees both.
  const seen = await one<{ duplicates: number; sender: number }>(
    db,
    `select
       (select count(*) from inbox_messages where body_sha256 = $1 and id::text <> $3) as duplicates,
       (select count(*) from inbox_messages
          where lower(email) = lower($2) and received_at > now() - interval '1 day' and id::text <> $3) as sender`,
    [fingerprint(body), enquiry.email, self],
  );
  return classifySafe({
    kind: enquiry.category,
    name: enquiry.name,
    email: enquiry.email,
    company: enquiry.company,
    role: enquiry.role,
    url: enquiry.url,
    body,
    signals: {
      trap: message.signals.trap,
      clientHits: message.signals.clientHits,
      duplicates: seen?.duplicates ?? 0,
      senderRecent: seen?.sender ?? 0,
    },
  });
}

/**
 * Stores one forwarded enquiry with its screening. A repeat of the same form
 * key is the same message: nothing is added (a later, successful email copy is
 * noted). Returns the id only for a new row.
 */
export async function ingest(db: Db, payload: IngestPayload, aiEnabled: boolean) {
  const { enquiry, signals } = payload;
  const body = bodyOf(enquiry);
  const classification = await screen(db, { fields: enquiry, signals });
  const language = languageOf(body);
  const status = statusFor(classification.risk_level);
  return tx(db, async (client) => {
    const row = await one<{ id: string; inserted: boolean }>(
      client,
      `insert into inbox_messages
         (reference, idempotency_key, kind, locale, name, email, fields, body, body_sha256, signals,
          emailed, language, language_confidence, language_mixed, category, risk_level,
          classification_original, classification, ai_state, status)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $17, $18, $19)
       on conflict (idempotency_key) do update
         set emailed = inbox_messages.emailed or excluded.emailed
       returning id, (xmax = 0) as inserted`,
      [
        payload.reference,
        payload.idempotencyKey,
        enquiry.category,
        enquiry.locale,
        enquiry.name,
        enquiry.email,
        enquiry,
        body,
        fingerprint(body),
        signals,
        signals.emailed,
        language.language,
        language.confidence,
        JSON.stringify(language.mixed),
        classification.category,
        classification.risk_level,
        classification,
        aiEnabled ? 'pending' : 'off',
        status,
      ],
    );
    if (!row?.inserted) return { id: null, duplicate: true, status };
    await client.query(
      `insert into inbox_events (message_id, actor, action, to_status, detail) values ($1, 'system', 'received', $2, $3)`,
      [row.id, status, { risk: classification.risk_level, category: classification.category }],
    );
    return { id: row.id, duplicate: false, status };
  });
}

// --------------------------------------------------------------- AI ----

const NOTE = (error: unknown) =>
  error instanceof Unavailable ? error.message : 'The AI step failed unexpectedly.';

/** Translates into `to` and stores the result, replacing an earlier one. Throws Unavailable. */
export async function translate(db: Db, ai: InboxAi, message: MessageRow, to: 'bg' | 'en') {
  const source = mask(message.body);
  const result = restore(await ai.translate(source.masked, to), source);
  await db.query(
    `insert into inbox_translations (message_id, target_lang, text, uncertain, notes, provider, model)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (message_id, target_lang) do update set text = excluded.text,
       uncertain = excluded.uncertain, notes = excluded.notes, provider = excluded.provider,
       model = excluded.model, created_at = now()`,
    [
      message.id,
      to,
      result.text,
      result.uncertain,
      JSON.stringify(result.notes),
      ai.provider,
      ai.model,
    ],
  );
  await event(db, message.id, 'system', 'translated', null, null, {
    to,
    uncertain: result.uncertain,
  });
  return result;
}

/**
 * The AI pass after a message is stored: a second opinion, then a translation
 * when the message is not in a language the owner reads. A failure leaves the
 * message exactly where the heuristics put it and says so; it is never reported
 * as done.
 */
export async function enrich(db: Db, ai: InboxAi | null, id: string, translateTo: 'bg' | 'en') {
  const message = await getMessage(db, id);
  if (!message) return;
  if (!ai) {
    await db.query("update inbox_messages set ai_state = 'off' where id = $1", [id]);
    return;
  }
  try {
    const opinion = await ai.assess(mask(message.body).masked);
    const merged = merge(message.classification, opinion);
    const wanted = statusFor(merged.risk_level);
    // Only a message nobody has moderated yet moves, and only to a stricter place.
    const untouched = !message.marked_safe_at && !message.previous_status;
    const escalate = untouched && message.status !== 'spam' && RANK[wanted] > RANK[message.status];
    // The heuristics named no language: take the model's word for it.
    const language =
      message.language === 'und' && opinion.language !== 'und'
        ? opinion.language
        : message.language;
    await db.query(
      `update inbox_messages set classification = $2, category = $3, risk_level = $4, language = $5,
         status = $6, ai_state = 'done', ai_note = null, updated_at = now() where id = $1`,
      [
        id,
        merged,
        merged.category,
        merged.risk_level,
        language,
        escalate ? wanted : message.status,
      ],
    );
    if (escalate)
      await event(db, id, 'system', 'escalated', message.status, wanted, {
        risk: merged.risk_level,
        by: 'ai',
      });
    if (
      !['bg', 'en', 'und'].includes(language) ||
      message.language_mixed.some((l) => !['bg', 'en'].includes(l))
    )
      await translate(db, ai, { ...message, language }, translateTo);
  } catch (error) {
    await db.query(
      "update inbox_messages set ai_state = 'unavailable', ai_note = $2, updated_at = now() where id = $1",
      [id, NOTE(error)],
    );
    await event(db, id, 'system', 'ai_unavailable', null, null, { note: NOTE(error) });
  }
}

// -------------------------------------------------------------- reads ----

export const getMessage = (db: Queryable, id: string) =>
  one<MessageRow>(db, 'select * from inbox_messages where id = $1', [id]);

export const VIEWS = {
  inbox: "status = 'inbox'",
  unread: "status = 'inbox' and read_at is null",
  review: "status = 'review'",
  recruitment: "category in ('recruitment', 'job_opportunity') and status in ('inbox', 'review')",
  freelance: "category = 'freelance' and status in ('inbox', 'review')",
  collaborations: "category = 'collaboration' and status in ('inbox', 'review')",
  spam: "status = 'spam'",
  quarantine: "status = 'quarantine'",
  archive: "status = 'archived'",
} as const;
export type View = keyof typeof VIEWS;

const SORTS = {
  newest: 'received_at desc',
  oldest: 'received_at',
  risk: `array_position(array['critical','high','unknown','medium','low'], risk_level), received_at desc`,
  sender: 'lower(name), received_at desc',
} as const;
export type Sort = keyof typeof SORTS;
export const PAGE_SIZE = 50;

export const listQuery = z.object({
  view: z.enum(Object.keys(VIEWS) as [View, ...View[]]).catch('inbox'),
  q: z.string().trim().max(200).catch(''),
  risk: z.enum(['', 'low', 'medium', 'high', 'critical', 'unknown']).catch(''),
  lang: z
    .string()
    .regex(/^[a-z]{2,3}$/)
    .or(z.literal(''))
    .catch(''),
  sort: z.enum(Object.keys(SORTS) as [Sort, ...Sort[]]).catch('newest'),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export type ListQuery = z.infer<typeof listQuery>;

export async function listMessages(db: Queryable, query: ListQuery) {
  // The view and the sort are picked from the fixed lists above; everything a
  // person typed travels as a parameter.
  const where: string[] = [VIEWS[query.view]];
  const values: unknown[] = [];
  if (query.q) {
    values.push(`%${query.q.replace(/[\\%_]/g, '\\$&')}%`);
    where.push(
      `(name ilike $${values.length} or email ilike $${values.length} or body ilike $${values.length} or reference ilike $${values.length})`,
    );
  }
  if (query.risk) {
    values.push(query.risk);
    where.push(`risk_level = $${values.length}`);
  }
  if (query.lang) {
    values.push(query.lang);
    where.push(`language = $${values.length}`);
  }
  values.push(PAGE_SIZE + 1, (query.page - 1) * PAGE_SIZE);
  const rows = await many<MessageRow>(
    db,
    `select * from inbox_messages where ${where.join(' and ')}
     order by ${SORTS[query.sort]} limit $${values.length - 1} offset $${values.length}`,
    values,
  );
  return { rows: rows.slice(0, PAGE_SIZE), more: rows.length > PAGE_SIZE };
}

export async function viewCounts(db: Queryable) {
  const row = await one<Record<View, number>>(
    db,
    `select ${Object.entries(VIEWS)
      .map(([view, where]) => `count(*) filter (where ${where}) as ${view}`)
      .join(', ')} from inbox_messages`,
  );
  return row ?? (Object.fromEntries(Object.keys(VIEWS).map((v) => [v, 0])) as Record<View, number>);
}

export const languagesSeen = async (db: Queryable) =>
  (
    await many<{ language: string }>(db, 'select distinct language from inbox_messages order by 1')
  ).map((row) => row.language);

export const translationsFor = (db: Queryable, id: string) =>
  many<{
    target_lang: 'bg' | 'en';
    text: string;
    uncertain: boolean;
    notes: string[];
    provider: string;
    model: string;
    created_at: Date;
  }>(db, 'select * from inbox_translations where message_id = $1', [id]);

export const eventsFor = (db: Queryable, id: string) =>
  many<{
    at: Date;
    actor: string;
    action: string;
    from_status: string | null;
    to_status: string | null;
    detail: Record<string, unknown>;
  }>(db, 'select * from inbox_events where message_id = $1 order by id', [id]);

// --------------------------------------------------------- moderation ----

const event = (
  db: Queryable,
  id: string,
  actor: 'system' | 'admin',
  action: string,
  from: string | null,
  to: string | null,
  detail: Record<string, unknown> = {},
) =>
  db.query(
    'insert into inbox_events (message_id, actor, action, from_status, to_status, detail) values ($1, $2, $3, $4, $5, $6)',
    [id, actor, action, from, to, detail],
  );

export const ACTIONS = [
  'mark_safe',
  'mark_spam',
  'quarantine',
  'restore',
  'archive',
  'reclassify',
  'set_category',
  'mark_read',
  'mark_unread',
] as const;
export type Action = (typeof ACTIONS)[number];

/**
 * One moderation decision by the signed-in admin: applied, recorded as an event
 * on the message, and written to the audit log (action and id only, no text).
 * Returns the message as it now is, or undefined when there is none.
 */
export async function moderate(
  db: Db,
  id: string,
  action: Action,
  input: { category?: string | undefined } = {},
  ip: string | null = null,
) {
  const result = await tx(db, async (client) => {
    const message = await one<MessageRow>(
      client,
      'select * from inbox_messages where id = $1 for update',
      [id],
    );
    if (!message) return undefined;
    const from = message.status;
    const move = async (to: Status, extra = '') => {
      await client.query(
        `update inbox_messages set status = $2, previous_status = $3, updated_at = now() ${extra} where id = $1`,
        [id, to, to === from ? message.previous_status : from],
      );
      return to;
    };
    let to: Status = from;
    let detail: Record<string, unknown> = {};
    if (action === 'mark_safe') {
      to = await move('inbox', ', marked_safe_at = now()');
      // Released: file it where an ordinary message of its kind goes, so it
      // shows under Recruitment or Freelance and not under what it was held as.
      if ((UNWANTED as readonly string[]).includes(message.category)) {
        const f = message.fields;
        const category = ordinaryCategory({ ...f, kind: f.category, body: message.body });
        detail = { category_from: message.category, category_to: category };
        await client.query(
          'update inbox_messages set category = $2, classification = $3 where id = $1',
          [id, category, { ...message.classification, category, manual_category: true }],
        );
      }
    } else if (action === 'mark_spam') to = await move('spam', ', marked_safe_at = null');
    else if (action === 'quarantine') to = await move('quarantine', ', marked_safe_at = null');
    else if (action === 'archive') to = await move('archived');
    else if (action === 'restore') {
      // Out of the archive: back where it was. Out of spam, quarantine or review: to the inbox.
      const back =
        from === 'archived' && ['inbox', 'review'].includes(message.previous_status ?? '')
          ? (message.previous_status as Status)
          : 'inbox';
      to = await move(back);
    } else if (action === 'mark_read' || action === 'mark_unread') {
      await client.query(
        `update inbox_messages set read_at = ${action === 'mark_read' ? 'coalesce(read_at, now())' : 'null'} where id = $1`,
        [id],
      );
    } else if (action === 'set_category') {
      const category = z.enum(CATEGORIES).parse(input.category);
      detail = { from: message.category, to: category };
      await client.query(
        'update inbox_messages set category = $2, classification = $3, updated_at = now() where id = $1',
        [id, category, { ...message.classification, category, manual_category: true }],
      );
    } else {
      // Reclassify: the checks run again on the stored original. A message the
      // admin marked safe keeps its place; any other goes where the result says.
      const fresh = await screen(client, message, id);
      to = message.marked_safe_at ? from : statusFor(fresh.risk_level);
      detail = { risk: fresh.risk_level, category: fresh.category, was: message.risk_level };
      await client.query(
        `update inbox_messages set classification = $2, category = $3, risk_level = $4, status = $5,
           previous_status = $6, updated_at = now() where id = $1`,
        [
          id,
          fresh,
          fresh.category,
          fresh.risk_level,
          to,
          to === from ? message.previous_status : from,
        ],
      );
    }
    await event(client, id, 'admin', action, from, to, detail);
    return { reference: message.reference };
  });
  if (!result) return undefined;
  await audit(db, `inbox.${action}`, 'inbox_message', id, { reference: result.reference }, ip);
  return getMessage(db, id);
}

/** Opening a message reads it. Not a moderation decision, so no event. */
export const markOpened = (db: Queryable, id: string) =>
  db.query('update inbox_messages set read_at = now() where id = $1 and read_at is null', [id]);

/** Permanent. The message, its translations and its history go; the audit log keeps the fact. */
export async function deleteMessage(db: Db, id: string, ip: string | null = null) {
  const row = await one<{ reference: string }>(
    db,
    'delete from inbox_messages where id = $1 returning reference',
    [id],
  );
  if (row) await audit(db, 'inbox.deleted', 'inbox_message', id, { reference: row.reference }, ip);
  return Boolean(row);
}

/**
 * Retention, from Settings (0 keeps): everything after `days`, and spam and
 * quarantine after the shorter `junkDays`. Age decides, never the classification
 * of a message that is still in the inbox.
 */
export async function purge(db: Db, days: number, junkDays: number) {
  let removed = 0;
  if (junkDays > 0)
    removed +=
      (
        await db.query(
          `delete from inbox_messages where status in ('spam', 'quarantine')
           and received_at < now() - make_interval(days => $1)`,
          [junkDays],
        )
      ).rowCount ?? 0;
  if (days > 0)
    removed +=
      (
        await db.query(
          'delete from inbox_messages where received_at < now() - make_interval(days => $1)',
          [days],
        )
      ).rowCount ?? 0;
  if (removed) await audit(db, 'inbox.purged', null, null, { removed, days, junkDays });
  return removed;
}

/** Messages whose AI pass was cut off by a restart, newest first. */
export const pendingAi = async (db: Queryable) =>
  (
    await many<{ id: string }>(
      db,
      `select id from inbox_messages where ai_state = 'pending'
       and received_at between now() - interval '7 days' and now() - interval '10 minutes'
       order by received_at desc limit 20`,
    )
  ).map((row) => row.id);
