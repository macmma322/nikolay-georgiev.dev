// node --test mail-agent/inbox.test.mjs
// Forwarding an enquiry to the workspace inbox: signed, bounded, never in the
// email's way, and switched off unless configured.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { createContactHandler } from './contact.mjs';
import { createInboxForwarder } from './inbox.mjs';

const ORIGIN = 'https://nikolay-georgiev.dev';
const URL_ = 'https://workspace.example.test/ingest/contact';
const SECRET = 'shared-inbox-secret-0123456789abcdef-test';
const person = { name: 'Ana Ivanova', email: 'ana@studio.bg' };
const tick = () => new Promise((resolve) => setImmediate(resolve));

/** A contact handler with a recording email sender and a recording forwarder. */
function setup(over = {}) {
  const sent = [];
  const forwarded = [];
  const audits = [];
  let clock = 1_800_000_000_000;
  const handle = createContactHandler({
    send: async (mail) => {
      if (over.sendFails) throw new Error('Resend 500');
      sent.push(mail);
    },
    origins: [ORIGIN],
    random: (n) => new Uint8Array(n).fill(7),
    now: () => clock,
    audit: (entry) => audits.push(entry),
    forward:
      'forward' in over
        ? over.forward
        : async (payload) => {
            forwarded.push(payload);
          },
    ...over.options,
  });
  let n = 0;
  const post = (data, { ip = '1.2.3.4', startedAt = clock - 10_000 } = {}) =>
    handle({
      origin: ORIGIN,
      ip,
      body: JSON.stringify({
        idempotencyKey: `key-${String((n += 1)).padStart(16, '0')}`,
        startedAt,
        ...person,
        category: 'general',
        ...data,
      }),
    });
  return { post, sent, forwarded, audits, advance: (ms) => (clock += ms), now: () => clock };
}

test('a delivered enquiry is also forwarded, with behaviour signals and no address of any kind', async () => {
  const h = setup();
  const response = await h.post({ message: 'Is Caelora open source?', locale: 'bg' });
  await tick();
  assert.equal(response.status, 200);
  assert.equal(h.sent.length, 1);
  assert.equal(h.forwarded.length, 1);
  const [payload] = h.forwarded;
  assert.equal(payload.reference, response.body.reference);
  assert.equal(payload.idempotencyKey, 'key-0000000000000001');
  assert.deepEqual(payload.enquiry, {
    category: 'general',
    locale: 'bg',
    name: 'Ana Ivanova',
    email: 'ana@studio.bg',
    message: 'Is Caelora open source?',
  });
  assert.deepEqual(payload.signals, { trap: null, fillMs: 10_000, clientHits: 1, emailed: true });
  // The client's address travels nowhere, in any form.
  assert.doesNotMatch(JSON.stringify(payload), /1\.2\.3\.4/);
  assert.doesNotMatch(JSON.stringify(h.audits), /Ana|studio\.bg|Caelora/);
});

test('without a forwarder the form behaves exactly as before', async () => {
  const h = setup({ forward: null });
  assert.equal((await h.post({ message: 'Is Caelora open source?' })).status, 200);
  assert.equal(h.sent.length, 1);
  const bot = await h.post({ message: 'Buy now, friends!', website: 'spam.example' });
  assert.equal(bot.status, 200);
  assert.equal(h.sent.length, 1);
  assert.deepEqual(
    h.audits.map((entry) => entry.contact),
    ['delivered', 'trapped'],
  );
});

test('the email never waits for the inbox, and a failing inbox changes nothing the visitor sees', async () => {
  let release;
  const slow = setup({ forward: () => new Promise((resolve) => (release = resolve)) });
  const response = await slow.post({ message: 'Is Caelora open source?' });
  assert.equal(response.status, 200, 'answered while the forward is still pending');
  release();

  for (const forward of [
    async () => {
      throw new Error('workspace down');
    },
    () => {
      throw new Error('thrown before any promise');
    },
  ]) {
    const h = setup({ forward });
    const answer = await h.post({ message: 'Is Caelora open source?' });
    await tick();
    assert.equal(answer.status, 200);
    assert.equal(h.sent.length, 1);
    assert.ok(h.audits.some((entry) => entry.inbox === 'failed'));
  }
});

test('trapped submissions are kept for review, marked, capped and never emailed', async () => {
  const h = setup({ options: { trapPerIpHourly: 2, trapDailyCap: 3 } });
  const honeypot = await h.post({ message: 'Buy now, friends!', website: 'spam.example' });
  const fast = await h.post(
    { message: 'A real person with fast autofill.' },
    { startedAt: h.now() - 500 },
  );
  await tick();
  // Both look like a success to the sender, and neither sends an email.
  assert.equal(honeypot.status, 200);
  assert.equal(fast.status, 200);
  assert.equal(h.sent.length, 0);
  assert.deepEqual(
    h.forwarded.map((p) => [p.signals.trap, p.signals.emailed, p.signals.fillMs]),
    [
      ['honeypot', false, 10_000],
      ['fast', false, 500],
    ],
  );
  // What the honeypot field held is not passed on.
  assert.doesNotMatch(JSON.stringify(h.forwarded), /spam\.example/);
  // A third from the same client in the hour is dropped, as all of them were before.
  await h.post({ message: 'Buy now, friends! Again.', website: 'x' });
  await tick();
  assert.equal(h.forwarded.length, 2);
  // Another client still gets through, until the day's allowance is used.
  await h.post({ message: 'Buy now, friends! Three.', website: 'x' }, { ip: '5.5.5.5' });
  await h.post({ message: 'Buy now, friends! Four.', website: 'x' }, { ip: '6.6.6.6' });
  await tick();
  assert.equal(h.forwarded.length, 3);
  // Trapped and invalid: nothing to keep.
  await h.post({ message: '', website: 'x' }, { ip: '7.7.7.7' });
  await tick();
  assert.equal(h.forwarded.length, 3);
  // Traps do not use up the allowance of real enquiries.
  assert.equal((await h.post({ message: 'A genuine question, at last.' })).status, 200);
  assert.equal(h.sent.length, 1);
});

test('rate limits hold with forwarding on, and a refused submission is not forwarded', async () => {
  const h = setup();
  for (let i = 0; i < 5; i += 1)
    assert.equal((await h.post({ message: `Message number ${i}` })).status, 200);
  assert.equal((await h.post({ message: 'One more message' })).status, 429);
  assert.equal((await h.post({ message: 'no' })).status, 429);
  assert.equal((await h.post({ message: 'short' }, { ip: '9.9.9.9' })).status, 422);
  await tick();
  assert.equal(h.forwarded.length, 5);
  assert.deepEqual(
    h.forwarded.map((p) => p.signals.clientHits),
    [1, 2, 3, 4, 5],
  );
});

test('duplicate and concurrent submissions of one key are forwarded once', async () => {
  const h = setup();
  const body = JSON.stringify({
    idempotencyKey: 'key-same-0000000001',
    startedAt: h.now() - 10_000,
    ...person,
    category: 'general',
    message: 'Sent by six impatient clicks.',
  });
  const handle = createContactHandler({
    send: async (mail) => h.sent.push(mail),
    origins: [ORIGIN],
    random: (n) => new Uint8Array(n).fill(7),
    now: h.now,
    forward: async (payload) => h.forwarded.push(payload),
  });
  const answers = await Promise.all(
    Array.from({ length: 6 }, () => handle({ origin: ORIGIN, ip: '1.2.3.4', body })),
  );
  await handle({ origin: ORIGIN, ip: '1.2.3.4', body });
  await tick();
  assert.equal(new Set(answers.map((a) => a.body.reference)).size, 1);
  assert.equal(h.sent.length, 1);
  assert.equal(h.forwarded.length, 1);
});

test('when the email fails the enquiry still reaches the inbox, and a retry keeps its reference', async () => {
  const forwarded = [];
  let fail = true;
  const sent = [];
  let clock = 1_800_000_000_000;
  let byte = 0;
  const handle = createContactHandler({
    send: async (mail) => {
      if (fail) throw new Error('Resend 500');
      sent.push(mail);
    },
    origins: [ORIGIN],
    // A different reference every time one is made.
    random: (n) => new Uint8Array(n).fill((byte += 1)),
    now: () => clock,
    forward: async (payload) => forwarded.push(payload),
  });
  const body = JSON.stringify({
    idempotencyKey: 'key-retry-000000001',
    startedAt: clock - 10_000,
    ...person,
    category: 'general',
    message: 'Sent while the mail provider was down.',
  });
  const first = await handle({ origin: ORIGIN, ip: '1.2.3.4', body });
  assert.equal(first.status, 502);
  fail = false;
  clock += 60_000;
  const second = await handle({ origin: ORIGIN, ip: '1.2.3.4', body });
  await tick();
  assert.equal(second.status, 200);
  assert.deepEqual(
    forwarded.map((p) => p.signals.emailed),
    [false, true],
  );
  // One message in the inbox (same key), under the reference the visitor was shown.
  assert.equal(new Set(forwarded.map((p) => p.idempotencyKey)).size, 1);
  assert.equal(forwarded[0].reference, forwarded[1].reference);
  assert.equal(second.body.reference, forwarded[1].reference);
  assert.match(sent[0].text, new RegExp(second.body.reference));
});

// ---------- the forwarder itself ----------

const recorder = (answers) => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const answer = answers[Math.min(calls.length - 1, answers.length - 1)];
    if (answer instanceof Error) throw answer;
    return { ok: answer >= 200 && answer < 300, status: answer };
  };
  return { calls, fetch };
};
const forwarder = (answers, over = {}) => {
  const net = recorder(answers);
  const audits = [];
  const waits = [];
  const forward = createInboxForwarder({
    url: URL_,
    secret: SECRET,
    fetch: net.fetch,
    now: () => 1_800_000_000_000,
    audit: (entry) => audits.push(entry),
    wait: async (ms) => waits.push(ms),
    ...over,
  });
  return { forward, audits, waits, ...net };
};
const sample = {
  reference: 'NG-ABC234',
  idempotencyKey: 'key-0000000000000001',
  enquiry: { category: 'general', locale: 'en', ...person, message: 'Hello there, Nikolay.' },
  signals: { trap: null, fillMs: 9000, clientHits: 1, emailed: true },
};

test('each forward is one signed JSON post that follows no redirect', async () => {
  const f = forwarder([200]);
  assert.equal(await f.forward(sample), true);
  assert.equal(f.calls.length, 1);
  const { url, init } = f.calls[0];
  assert.equal(url, URL_);
  assert.equal(init.method, 'POST');
  assert.equal(init.redirect, 'error');
  assert.ok(init.signal instanceof AbortSignal);
  assert.deepEqual(JSON.parse(init.body), { v: 1, ...sample });
  const timestamp = init.headers['x-inbox-timestamp'];
  assert.equal(timestamp, '1800000000000');
  assert.equal(
    init.headers['x-inbox-signature'],
    createHmac('sha256', SECRET).update(`${timestamp}.${init.body}`).digest('hex'),
  );
  // The secret itself is never sent, and the log has the reference only.
  assert.doesNotMatch(JSON.stringify(init), new RegExp(SECRET));
  assert.deepEqual(f.audits, [{ inbox: 'forwarded', reference: 'NG-ABC234', attempt: 1 }]);
});

test('a busy or unreachable workspace is retried a little, then given up on, with no personal data logged', async () => {
  const recovered = forwarder([503, new Error('boom'), 200]);
  assert.equal(await recovered.forward(sample), true);
  assert.equal(recovered.calls.length, 3);
  assert.deepEqual(recovered.waits, [400, 800]);

  const down = forwarder([503]);
  assert.equal(await down.forward(sample), false);
  assert.equal(down.calls.length, 3);
  assert.deepEqual(down.audits, [
    { inbox: 'failed', reference: 'NG-ABC234', reasons: ['status 503'] },
  ]);

  const timeout = Object.assign(new Error('The operation was aborted'), { name: 'TimeoutError' });
  const slow = forwarder([timeout]);
  assert.equal(await slow.forward(sample), false);
  assert.deepEqual(slow.audits[0].reasons, ['TimeoutError']);

  // Refused outright (bad signature, bad payload): asking again cannot help.
  for (const status of [404, 422]) {
    const refused = forwarder([status]);
    assert.equal(await refused.forward(sample), false);
    assert.equal(refused.calls.length, 1, String(status));
  }
  // Told to slow down: worth another try.
  const limited = forwarder([429, 200]);
  assert.equal(await limited.forward(sample), true);
  for (const f of [recovered, down, slow])
    assert.doesNotMatch(JSON.stringify(f.audits), /Ana|studio\.bg|Hello there/);
});

test('the forwarder is off unless it is configured safely', () => {
  assert.equal(createInboxForwarder(), null);
  assert.equal(createInboxForwarder({ url: '', secret: '' }), null);
  const audits = [];
  const audit = (entry) => audits.push(entry);
  // Half-configured, plain http to another host, or a secret too short to be one.
  assert.equal(createInboxForwarder({ url: URL_, secret: '', audit }), null);
  assert.equal(createInboxForwarder({ url: '', secret: SECRET, audit }), null);
  assert.equal(
    createInboxForwarder({ url: 'http://workspace.example.test/x', secret: SECRET, audit }),
    null,
  );
  assert.equal(createInboxForwarder({ url: 'not a url', secret: SECRET, audit }), null);
  assert.equal(createInboxForwarder({ url: URL_, secret: 'short', audit }), null);
  assert.equal(audits.length, 5);
  assert.ok(audits.every((entry) => entry.inbox === 'misconfigured'));
  assert.doesNotMatch(JSON.stringify(audits), new RegExp(SECRET));
  assert.equal(
    typeof createInboxForwarder({ url: 'http://localhost:18787/ingest/contact', secret: SECRET }),
    'function',
  );
});

test('every module the server loads is copied into the image', () => {
  const here = new URL('.', import.meta.url);
  const dockerfile = readFileSync(new URL('Dockerfile', here), 'utf8');
  const modules = readdirSync(here).filter(
    (name) => name.endsWith('.mjs') && !name.endsWith('.test.mjs'),
  );
  assert.ok(modules.includes('inbox.mjs'));
  for (const name of modules)
    assert.match(dockerfile, new RegExp(`\\b${name.replace('.', '\\.')}\\b`), name);
});
