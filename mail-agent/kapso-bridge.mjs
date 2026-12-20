// Level 2 bridge between Kapso's WhatsApp Assistant and mail-agent:
//
//   GET  /tools/availability  Live Sofia free slots from Google Calendar (schedule.mjs)
//                             so the Kapso Assistant shares real open times.
//   POST /tools/handoff       Delivers a plain-text WhatsApp handoff alert into
//                             info@nikolay-georgiev.dev via Resend (accepts either
//                             Bearer KAPSO_TOOL_TOKEN or signed Kapso project
//                             webhooks via X-Webhook-Signature).
//
// Zero external dependencies; zero customer PII written to disk or logs.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { DAY } from './state.mjs';

const HEX_64 = /^[0-9a-f]{64}$/i;
const sha256 = (value) => createHash('sha256').update(value).digest();

/** Constant-time token check (length-hiding via SHA-256); fails closed when unset. */
export function verifyBearerToken(headers = {}, secret = '') {
  if (!secret || typeof secret !== 'string') return false;
  const auth = String(headers.authorization ?? '').trim();
  const token = auth.toLowerCase().startsWith('bearer ')
    ? auth.slice(7).trim()
    : String(headers['x-kapso-tool-token'] ?? '').trim();
  if (!token) return false;
  return timingSafeEqual(sha256(token), sha256(secret));
}

/** Kapso webhook HMAC-SHA256 hex check over exact raw request bytes. */
export function verifyKapsoSignature(rawBody, signature, secret) {
  if (!secret || typeof signature !== 'string' || !HEX_64.test(signature)) return false;
  if (typeof rawBody !== 'string' && !Buffer.isBuffer(rawBody)) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature.toLowerCase(), 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Strips control chars except newlines; collapses single-line fields cleanly. */
const cleanLine = (value, max) =>
  String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);

const cleanBlock = (value, max) =>
  String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);

/** Normalizes both direct Kapso Agent tool payloads and Kapso project handoff webhooks. */
export function normalizeHandoff(payload = {}, headers = {}) {
  if (!payload || typeof payload !== 'object') return null;
  const data = payload.data && typeof payload.data === 'object' ? payload.data : payload;
  const conv =
    (data.conversation && typeof data.conversation === 'object' && data.conversation) ||
    (payload.conversation && typeof payload.conversation === 'object' && payload.conversation) ||
    {};
  const exec =
    (data.execution && typeof data.execution === 'object' && data.execution) ||
    (payload.execution && typeof payload.execution === 'object' && payload.execution) ||
    {};

  const category = cleanLine(data.category ?? payload.category ?? 'whatsapp', 40) || 'whatsapp';
  const reason = cleanLine(data.reason ?? payload.reason ?? exec.handoff_reason ?? '', 200);
  const summary = cleanBlock(
    data.summary ?? payload.summary ?? data.message ?? payload.message ?? exec.summary ?? '',
    4000,
  );
  const contactName = cleanLine(
    data.contactName ?? data.contact_name ?? conv.contact_name ?? '',
    120,
  );
  const phoneNumber = cleanLine(
    data.phoneNumber ?? data.phone_number ?? conv.phone_number ?? '',
    40,
  );
  const conversationId = cleanLine(
    data.conversationId ?? data.conversation_id ?? conv.id ?? '',
    80,
  );
  const language = cleanLine(data.language ?? payload.language ?? '', 16);

  if (!summary && !reason) return null;

  const rawKey =
    cleanLine(
      data.idempotencyKey ?? data.idempotency_key ?? headers['x-idempotency-key'] ?? exec.id ?? '',
      120,
    ) ||
    createHash('sha256')
      .update(JSON.stringify([conversationId, phoneNumber, reason, summary]))
      .digest('hex')
      .slice(0, 32);

  return {
    category,
    reason,
    summary,
    contactName,
    phoneNumber,
    conversationId,
    language,
    idempotencyKey: rawKey,
  };
}

/** Formats one plain-text handoff notification for Nikolay's inbox. */
export function formatHandoffEmail(handoff) {
  const who = handoff.contactName || handoff.phoneNumber || 'WhatsApp contact';
  const subject = cleanLine(`[WhatsApp handoff · ${handoff.category}] ${who}`, 140);
  const lines = [
    'WhatsApp assistant handoff (review and reply in Kapso Inbox).',
    '',
    `Category: ${handoff.category}`,
    ...(handoff.reason ? [`Reason: ${handoff.reason}`] : []),
    ...(handoff.contactName ? [`Contact: ${handoff.contactName}`] : []),
    ...(handoff.phoneNumber ? [`Phone: ${handoff.phoneNumber}`] : []),
    ...(handoff.language ? [`Language: ${handoff.language}`] : []),
    ...(handoff.conversationId ? [`Conversation ID: ${handoff.conversationId}`] : []),
    '',
    'Summary:',
    handoff.summary || '(no summary provided)',
  ];
  return { subject, text: lines.join('\n') };
}

export function createKapsoBridge({
  env,
  getState,
  audit,
  schedule,
  calendarConfigured,
  busyTimes,
  suggest,
  withinRules,
  describeHours,
  formatSlot,
  sendEmail,
  now = () => Date.now(),
}) {
  const toolToken = (env.KAPSO_TOOL_TOKEN ?? '').trim();
  const webhookSecret = (env.KAPSO_WEBHOOK_SECRET ?? '').trim();
  const availDailyCap = Number(env.KAPSO_AVAILABILITY_DAILY_CAP ?? 120);
  const handoffDailyCap = Number(env.KAPSO_HANDOFF_DAILY_CAP ?? 30);
  const seenHandoffs = new Map();

  const pruneSeen = () => {
    const cutoff = now() - DAY;
    for (const [k, at] of seenHandoffs) if (at < cutoff) seenHandoffs.delete(k);
  };

  async function handleAvailability({ url, headers }) {
    if (!verifyBearerToken(headers, toolToken)) {
      return { status: 401, body: { ok: false, error: 'unauthorized' } };
    }
    const state = getState();
    if (state.take('kapso:avail', availDailyCap, DAY) === null) {
      audit({ kapso: 'availability', action: 'limited' });
      return { status: 429, body: { ok: false, error: 'rate' } };
    }

    const parsedUrl = new URL(url, 'http://localhost');
    const requestedRaw = (parsedUrl.searchParams.get('requested') ?? '').trim();
    const parsedTime = requestedRaw ? Date.parse(requestedRaw) : Number.NaN;
    const requestedMs = Number.isNaN(parsedTime) ? undefined : parsedTime;

    const currentNow = now();
    let calendarLive = false;
    let result;
    if (calendarConfigured) {
      try {
        result = suggest(await busyTimes(schedule, currentNow), schedule, currentNow, requestedMs);
        calendarLive = true;
      } catch (error) {
        audit({
          kapso: 'availability',
          action: 'calendar_unavailable',
          reasons: [String(error.message).slice(0, 120)],
        });
      }
    }
    if (!result) {
      const outside = requestedMs !== undefined && !withinRules(requestedMs, schedule, currentNow);
      result = { requested: outside ? 'outside_rules' : 'none', slots: [] };
    }

    const slots = result.slots.map((slot) => formatSlot(slot, schedule));
    audit({
      kapso: 'availability',
      action: 'ok',
      calendarLive,
      requested: result.requested,
      slots: slots.length,
    });
    return {
      status: 200,
      body: {
        ok: true,
        timeZone: schedule.timeZone,
        usualHours: describeHours(schedule),
        durationMinutes: schedule.minutes,
        bookingUrl: schedule.bookingUrl || null,
        calendarLive,
        requested: result.requested,
        slots,
      },
    };
  }

  async function handleHandoff({ rawBody, headers }) {
    const authedByToken = verifyBearerToken(headers, toolToken);
    const authedByWebhook = verifyKapsoSignature(
      rawBody,
      headers['x-webhook-signature'],
      webhookSecret,
    );
    if (!authedByToken && !authedByWebhook) {
      return { status: 401, body: { ok: false, error: 'unauthorized' } };
    }

    let payload;
    try {
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch {
      return { status: 400, body: { ok: false, error: 'invalid' } };
    }

    const eventHeader = String(headers['x-webhook-event'] ?? payload?.type ?? '').trim();
    if (
      authedByWebhook &&
      !authedByToken &&
      eventHeader &&
      eventHeader !== 'workflow.execution.handoff'
    ) {
      audit({ kapso: 'handoff', action: 'ignored', event: eventHeader.slice(0, 60) });
      return { status: 200, body: { ok: true, ignored: true } };
    }

    const handoff = normalizeHandoff(payload, headers);
    if (!handoff) {
      return { status: 422, body: { ok: false, error: 'summary or reason required' } };
    }

    pruneSeen();
    const state = getState();
    const dedupeKey = `kapso-handoff:${state.key('kapso-handoff', handoff.idempotencyKey)}`;
    if (seenHandoffs.has(dedupeKey) || state.email(dedupeKey)?.status === 'sent') {
      audit({ kapso: 'handoff', action: 'duplicate', category: handoff.category });
      return { status: 200, body: { ok: true, duplicate: true } };
    }

    if (state.take('kapso:handoff', handoffDailyCap, DAY) === null) {
      audit({ kapso: 'handoff', action: 'limited', category: handoff.category });
      return { status: 429, body: { ok: false, error: 'rate' } };
    }

    const mail = formatHandoffEmail(handoff);
    try {
      await sendEmail({ ...mail, key: handoff.idempotencyKey });
    } catch (error) {
      audit({
        kapso: 'handoff',
        action: 'failed',
        category: handoff.category,
        reasons: [String(error.message).slice(0, 160)],
      });
      return { status: 502, body: { ok: false, error: 'send' } };
    }

    seenHandoffs.set(dedupeKey, now());
    state.mark(dedupeKey, 'sent');
    audit({ kapso: 'handoff', action: 'delivered', category: handoff.category });
    return { status: 200, body: { ok: true, delivered: true } };
  }

  return {
    configured: Boolean(toolToken || webhookSecret),
    handleAvailability,
    handleHandoff,
  };
}
