// node --test mail-agent/kapso-bridge.test.mjs
// Unit and HTTP tests for the Level 2 Kapso Assistant bridge (/tools/availability, /tools/handoff).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  formatHandoffEmail,
  normalizeHandoff,
  verifyBearerToken,
  verifyKapsoSignature,
} from './kapso-bridge.mjs';

const dir = mkdtempSync(join(tmpdir(), 'mail-agent-kapso-bridge-'));
const TOOL_TOKEN = 'kapso-bridge-secret-token';
const WEBHOOK_SECRET = 'kapso-project-webhook-secret';
Object.assign(process.env, {
  STATE_DIR: dir,
  RESEND_WEBHOOK_SECRET: `whsec_${Buffer.from('unused').toString('base64')}`,
  RESEND_API_KEY: 're_test',
  ANTHROPIC_API_KEY: 'sk-test',
  BOOKING_URL: 'https://calendar.app.google/intro',
  KAPSO_TOOL_TOKEN: TOOL_TOKEN,
  KAPSO_WEBHOOK_SECRET: WEBHOOK_SECRET,
  KAPSO_AVAILABILITY_DAILY_CAP: '10',
  KAPSO_HANDOFF_DAILY_CAP: '5',
});

const sentEmails = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const href = String(url);
  if (href.startsWith('http://127.0.0.1')) return realFetch(url, init);
  if (href === 'https://api.resend.com/emails') {
    sentEmails.push({
      headers: init.headers ?? {},
      body: JSON.parse(init.body),
    });
    return new Response(JSON.stringify({ id: 're_handoff_1' }), { status: 200 });
  }
  throw new Error(`unexpected fetch to ${href}`);
};

const audits = [];
const realLog = console.log;
console.log = (line, ...rest) => {
  try {
    const entry = JSON.parse(line);
    if (entry.audit) return audits.push(entry);
  } catch {}
  if (String(line).startsWith('mail agent on')) return;
  realLog(line, ...rest);
};

const { serve } = await import('./server.mjs');
let server;
let port = 0;
before(async () => {
  server = serve(0);
  await new Promise((resolve) => server.once('listening', resolve));
  port = server.address().port;
});
after(() => {
  server?.close();
  globalThis.fetch = realFetch;
  console.log = realLog;
  rmSync(dir, { recursive: true, force: true });
});

const sign = (raw, secret = WEBHOOK_SECRET) =>
  createHmac('sha256', secret).update(raw).digest('hex');

// ---------- Unit tests ----------

test('verifyBearerToken accepts exact Bearer or X-Kapso-Tool-Token and fails closed', () => {
  assert.equal(verifyBearerToken({ authorization: 'Bearer abc' }, 'abc'), true);
  assert.equal(verifyBearerToken({ 'x-kapso-tool-token': 'abc' }, 'abc'), true);
  assert.equal(verifyBearerToken({ authorization: 'Bearer wrong' }, 'abc'), false);
  assert.equal(verifyBearerToken({ authorization: 'Bearer abc' }, ''), false);
  assert.equal(verifyBearerToken({}, 'abc'), false);
});

test('verifyKapsoSignature verifies raw UTF-8 bytes and rejects tampering', () => {
  const raw = Buffer.from('{"summary":"Запитване за сайт"}', 'utf8');
  const sig = sign(raw, 'sec');
  assert.equal(verifyKapsoSignature(raw, sig, 'sec'), true);
  assert.equal(verifyKapsoSignature(Buffer.concat([raw, Buffer.from('!')]), sig, 'sec'), false);
  assert.equal(verifyKapsoSignature(raw, 'bad', 'sec'), false);
  assert.equal(verifyKapsoSignature(raw, sig, ''), false);
});

test('normalizeHandoff cleans control characters and formats single-line subject', () => {
  const h = normalizeHandoff({
    category: 'recruiter\r\nBcc: evil@x.test',
    reason: 'Job offer\nfor senior role',
    summary: 'Line 1\r\nLine 2\u0007',
    contactName: 'Maria\nIvanova',
    phoneNumber: '+359 88 000 0000',
    conversationId: 'conv_42',
    language: 'bg',
  });
  assert.ok(h);
  const mail = formatHandoffEmail(h);
  assert.equal(/[\r\n]/.test(mail.subject), false);
  assert.ok(mail.text.includes('Line 1\nLine 2'));
  assert.equal(mail.text.includes('\u0007'), false);
});

// ---------- HTTP endpoint tests ----------

test('GET /tools/availability rejects missing or wrong token', async () => {
  const noAuth = await realFetch(`http://127.0.0.1:${port}/tools/availability`);
  assert.equal(noAuth.status, 401);
  const badAuth = await realFetch(`http://127.0.0.1:${port}/tools/availability`, {
    headers: { authorization: 'Bearer wrong' },
  });
  assert.equal(badAuth.status, 401);
});

test('GET /tools/availability returns Sofia hours, booking URL and checks outside_rules', async () => {
  const res = await realFetch(
    `http://127.0.0.1:${port}/tools/availability?requested=2026-12-27T09:00:00%2B02:00`,
    { headers: { authorization: `Bearer ${TOOL_TOKEN}` } },
  );
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.timeZone, 'Europe/Sofia');
  assert.equal(body.durationMinutes, 30);
  assert.equal(body.bookingUrl, 'https://calendar.app.google/intro');
  assert.equal(body.requested, 'outside_rules'); // Sunday is outside call hours
  assert.match(body.usualHours, /Mon–Fri 13:00–14:00/);
});

test('POST /tools/handoff delivers once via Bearer token and deduplicates retries', async () => {
  const before = sentEmails.length;
  const payload = JSON.stringify({
    category: 'project',
    reason: 'Complex web app with logins',
    summary: 'Needs customer portal with billing and admin panel.',
    contactName: 'Georgi',
    phoneNumber: '+359881112233',
    conversationId: 'conv_99',
    idempotencyKey: 'handoff-key-99',
  });
  const send = () =>
    realFetch(`http://127.0.0.1:${port}/tools/handoff`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${TOOL_TOKEN}`,
        'content-type': 'application/json',
      },
      body: payload,
    });

  const first = await send();
  assert.equal(first.status, 200);
  assert.deepEqual(await first.json(), { ok: true, delivered: true });
  assert.equal(sentEmails.length - before, 1);
  assert.equal(sentEmails.at(-1).headers['Idempotency-Key'], 'wa-handoff-handoff-key-99');
  assert.match(sentEmails.at(-1).body.subject, /\[WhatsApp handoff · project\] Georgi/);

  // No PII in audit logs.
  const lastAudit = audits.findLast((a) => a.kapso === 'handoff');
  assert.equal(JSON.stringify(lastAudit).includes('881112233'), false);
  assert.equal(JSON.stringify(lastAudit).includes('Georgi'), false);

  // Retry returns duplicate without sending a second email.
  const second = await send();
  assert.equal(second.status, 200);
  assert.deepEqual(await second.json(), { ok: true, duplicate: true });
  assert.equal(sentEmails.length - before, 1);
});

test('POST /tools/handoff also accepts signed Kapso workflow.execution.handoff webhooks', async () => {
  const before = sentEmails.length;
  const raw = JSON.stringify({
    type: 'workflow.execution.handoff',
    conversation: { id: 'conv_wh_1', contact_name: 'Elena', phone_number: '+359889998877' },
    execution: { id: 'exec_wh_1', handoff_reason: 'Recruiter message', summary: 'Backend role' },
  });

  const badSig = await realFetch(`http://127.0.0.1:${port}/tools/handoff`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-webhook-event': 'workflow.execution.handoff',
      'x-webhook-signature': '0'.repeat(64),
    },
    body: raw,
  });
  assert.equal(badSig.status, 401);

  const ok = await realFetch(`http://127.0.0.1:${port}/tools/handoff`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-webhook-event': 'workflow.execution.handoff',
      'x-webhook-signature': sign(raw),
    },
    body: raw,
  });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true, delivered: true });
  assert.equal(sentEmails.length - before, 1);
});
