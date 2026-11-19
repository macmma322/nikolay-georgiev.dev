// POST /contact: the website form's only backend. It validates a submission
// with the shared rules (enquiry.mjs) and delivers it to the inbox as one
// email. This service stores nothing of it, and nothing is sent to the visitor,
// whose address is unverified (an auto-reply would let anyone mail any address
// from here). When the private workspace's inbox is configured (inbox.mjs), the
// same enquiry is also handed to it, where it is screened and kept.
import { formatEnquiryEmail, makeReference, validateEnquiry } from './enquiry.mjs';
import { DAY, HOUR, openState } from './state.mjs';

// Faster than a person can choose a type and type a name and a message.
const MIN_FILL_MS = 3000;

/**
 * @param {object} options
 * @param {(mail: {subject: string, text: string, replyTo: string, key: string}) => Promise<void>} options.send
 * @param {string[]} options.origins  page origins allowed to post
 * @param {(n: number) => Uint8Array} options.random
 * @param {ReturnType<typeof openState>} [options.state]  where the limits are counted
 * @param {null | ((payload: object) => Promise<unknown>)} [options.forward]  the workspace inbox, or null
 */
export function createContactHandler({
  send,
  origins,
  random,
  now = () => Date.now(),
  perIpHourly = 5,
  dailyCap = 50,
  trapPerIpHourly = 3,
  trapDailyCap = 30,
  audit = () => {},
  state = openState({ now }),
  forward = null,
}) {
  // Idempotency stays in memory: across a restart, Resend's Idempotency-Key
  // (24 hours) still stops a retried key from sending a second email.
  const results = new Map(); // idempotency key → finished or in-flight result
  // A retry after a failed send keeps the reference its first attempt was given.
  const references = new Map(); // idempotency key → { at, reference }

  const forget = () => {
    const cutoff = now() - DAY;
    for (const [key, entry] of results) if (entry.at < cutoff) results.delete(key);
    for (const [key, entry] of references) if (entry.at < cutoff) references.delete(key);
  };
  const referenceFor = (key) => {
    const known = references.get(key);
    if (known) return known.reference;
    const reference = makeReference(random);
    references.set(key, { at: now(), reference });
    return reference;
  };

  // Beside the email, never in its way: not awaited, and a failure is only logged.
  // What goes along is what was observed, not who it was: no address of any kind.
  const toInbox = (key, reference, enquiry, signals) => {
    if (!forward) return;
    Promise.resolve()
      .then(() => forward({ reference, idempotencyKey: key, enquiry, signals }))
      .catch(() => audit({ inbox: 'failed', reference, reasons: ['forwarder threw'] }));
  };
  const fillTime = (startedAt) => {
    const ms = now() - Number(startedAt);
    return Number.isFinite(ms) ? Math.min(Math.max(Math.round(ms), 0), DAY) : null;
  };

  return async function handleContact({ origin, ip, body }) {
    if (!origins.includes(origin)) return { status: 403, body: { ok: false, error: 'origin' } };
    let data;
    try {
      data = JSON.parse(body);
    } catch {
      return { status: 400, body: { ok: false, error: 'invalid' } };
    }
    const key = typeof data?.idempotencyKey === 'string' ? data.idempotencyKey : '';
    if (!/^[A-Za-z0-9-]{16,64}$/.test(key)) {
      return { status: 400, body: { ok: false, error: 'invalid' } };
    }
    forget();
    // A retry, a double click or a replayed request returns the first answer.
    const previous = results.get(key);
    if (previous) return previous.response;

    const pending = (async () => {
      // Bot traps answer like a success, so a bot learns nothing, and send no email.
      if (data.website || !(now() - Number(data.startedAt) >= MIN_FILL_MS)) {
        const trap = data.website ? 'honeypot' : 'fast';
        audit({ contact: 'trapped', reasons: [trap === 'honeypot' ? 'honeypot' : 'too fast'] });
        const reference = referenceFor(key);
        // A trap can be wrong (autofill is fast). With the workspace inbox on, a
        // trapped enquiry that is otherwise valid is kept there, marked, for a
        // person to judge: a few per client and per day, so a bot cannot fill it.
        if (forward) {
          const checked = validateEnquiry(data);
          const clientKey = `contact:trap:${state.key(ip)}`;
          if (
            checked.ok &&
            state.take(clientKey, trapPerIpHourly, HOUR) !== null &&
            state.take('contact:trap', trapDailyCap, DAY) !== null
          ) {
            toInbox(key, reference, checked.value, {
              trap,
              fillMs: fillTime(data.startedAt),
              clientHits: state.count(clientKey, HOUR),
              emailed: false,
            });
          }
        }
        return { status: 200, body: { ok: true, reference } };
      }
      // The address is salted and hashed before it is counted, so none is stored.
      const ipKey = `contact:ip:${state.key(ip)}`;
      const full = state.count('contact:day', DAY) >= dailyCap;
      if (full || state.count(ipKey, HOUR) >= perIpHourly) {
        audit({ contact: 'limited', reasons: [full ? 'daily cap' : 'per ip'] });
        return { status: 429, body: { ok: false, error: 'rate' } };
      }
      const checked = validateEnquiry(data);
      if (!checked.ok) {
        return { status: 422, body: { ok: false, error: 'invalid', fields: checked.errors } };
      }
      // Checked and counted with no await between: parallel posts cannot both pass.
      state.take(ipKey, perIpHourly, HOUR);
      state.take('contact:day', dailyCap, DAY);
      const reference = referenceFor(key);
      const mail = formatEnquiryEmail(checked.value, reference);
      const signals = {
        trap: null,
        fillMs: fillTime(data.startedAt),
        clientHits: state.count(ipKey, HOUR),
      };
      try {
        await send({ ...mail, replyTo: checked.value.email, key });
      } catch (error) {
        audit({ contact: 'failed', reference, reasons: [String(error.message).slice(0, 200)] });
        // The email did not go out. The workspace inbox, if there is one, still
        // gets the enquiry, so an outage at the mail provider does not lose it.
        toInbox(key, reference, checked.value, { ...signals, emailed: false });
        return { status: 502, body: { ok: false, error: 'send' } };
      }
      toInbox(key, reference, checked.value, { ...signals, emailed: true });
      // No names, addresses or message text in the log: category and outcome only.
      audit({
        contact: 'delivered',
        reference,
        category: checked.value.category,
        intent: checked.value.intent ?? null,
      });
      return { status: 200, body: { ok: true, reference } };
    })();

    results.set(key, { at: now(), response: pending });
    const response = await pending;
    // Only a delivered (or trapped) submission is final; failures may be retried.
    if (response.status === 200) results.set(key, { at: now(), response });
    else results.delete(key);
    return response;
  };
}
