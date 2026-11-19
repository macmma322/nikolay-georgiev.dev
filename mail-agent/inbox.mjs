// Hands a validated enquiry to the private workspace's inbox (contract-studio,
// POST /ingest/contact), where it is screened and kept for moderation. The
// email to the mailbox stays the delivery that counts: this runs beside it,
// never instead of it, and a failure here changes nothing the visitor sees.
//
// Off unless both INBOX_INGEST_URL and INBOX_INGEST_SECRET are set. Each request
// is signed (HMAC-SHA256 over "timestamp.body"), so the workspace can tell this
// service from anyone else who finds its address.
import { createHmac } from 'node:crypto';

const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * @param {object} options
 * @param {string} [options.url]     the workspace's ingest address
 * @param {string} [options.secret]  shared with the workspace, never logged
 * @returns {null | ((payload: object) => Promise<boolean>)} null when switched off
 */
export function createInboxForwarder({
  url = '',
  secret = '',
  fetch: request = fetch,
  now = () => Date.now(),
  audit = () => {},
  timeoutMs = 4000,
  attempts = 3,
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
} = {}) {
  if (!url && !secret) return null;
  let target;
  try {
    target = new URL(url);
  } catch {
    target = null;
  }
  // The body is personal data: https only, except a local workspace in development.
  const safe =
    target &&
    (target.protocol === 'https:' || (target.protocol === 'http:' && LOCAL.has(target.hostname)));
  if (!safe || secret.length < 32) {
    audit({ inbox: 'misconfigured', reasons: [safe ? 'secret too short' : 'url'] });
    return null;
  }

  return async function forward(payload) {
    const body = JSON.stringify({ v: 1, ...payload });
    let reason = '';
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      // Signed afresh each time: the workspace accepts a timestamp for five minutes.
      const timestamp = String(now());
      try {
        const response = await request(target, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-inbox-timestamp': timestamp,
            'x-inbox-signature': createHmac('sha256', secret)
              .update(`${timestamp}.${body}`)
              .digest('hex'),
          },
          body,
          redirect: 'error',
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (response.ok) {
          // The reference and the outcome: never a name, an address or the text.
          audit({ inbox: 'forwarded', reference: payload.reference, attempt });
          return true;
        }
        reason = `status ${response.status}`;
        // Refused for what was sent or who sent it: asking again cannot help.
        if (response.status < 500 && response.status !== 429) break;
      } catch (error) {
        reason = String(error?.name ?? 'error').slice(0, 60);
      }
      if (attempt < attempts) await wait(400 * attempt);
    }
    // ponytail: retries live in this process only. A workspace that is down for
    // longer misses the message in its inbox (the email still arrived); add a
    // queue on the volume if that ever matters.
    audit({ inbox: 'failed', reference: payload.reference, reasons: [reason] });
    return false;
  };
}
