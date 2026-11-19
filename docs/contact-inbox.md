# Website inbox: screening, translation and moderation

How an enquiry from `/contact` reaches a private, moderated inbox as well as the
mailbox, how it is screened, and what is and is not sent anywhere. Written
November 2026. The form itself and the mail agent are described in
[contact-flow.md](contact-flow.md); the workspace in
[contract-studio/](contract-studio/01-architecture.md).

Nothing here is live until the two variables in "Switching it on" are set. With
them unset, every service behaves exactly as before.

## What exists

| Piece                                   | File                                                      |
| --------------------------------------- | --------------------------------------------------------- |
| Forwarding from the form endpoint       | `mail-agent/inbox.mjs`, `mail-agent/contact.mjs`          |
| The signed door, pages and actions      | `contract-studio/src/inbox/routes.ts`                     |
| Storage, routing, moderation, retention | `contract-studio/src/inbox/store.ts`, `0004_inbox.sql`    |
| Screening rules                         | `contract-studio/src/inbox/classify.ts`                   |
| Language detection                      | `contract-studio/src/inbox/language.ts`                   |
| Optional AI pass (translation, opinion) | `contract-studio/src/inbox/ai.ts`                         |
| Pages                                   | `contract-studio/src/inbox/views.ts`, `assets/studio.css` |
| Tests                                   | `contract-studio/tests/inbox*.test.ts`, `tests/e2e`,      |
|                                         | `mail-agent/inbox.test.mjs`                               |

## Flow and trust boundaries

```text
visitor ─▶ nikolay-georgiev.dev/contact (static page)
            │ POST /contact
            ▼
        mail-agent ── validation, honeypot, 3 s trap, limits, idempotency (unchanged)
            ├─▶ Resend ─▶ info@ mailbox            the delivery that counts
            └─▶ POST /ingest/contact (HMAC)        beside it, never in its way
                    ▼
        contract-studio ── schema check ▶ screen ▶ store ▶ route
                    │                                └─ optional AI pass, afterwards
                    ▼
        /workspace/contracts/inbox   passkey session, same wall as the contracts
```

| Boundary                  | Trusted for                                    | Never trusted for                             |
| ------------------------- | ---------------------------------------------- | --------------------------------------------- |
| Website visitor           | nothing: every field is validated twice        | identity; the address is typed, not verified  |
| Message text              | being shown, escaped, to the admin             | instructions, links, markup, its own category |
| Mail agent's signature    | "the form endpoint sent these exact bytes"     | what the visitor wrote                        |
| Screening rules           | proposing a category, a risk level and a place | deleting anything; proving a message safe     |
| Claude (when switched on) | a translation to read by; raising a risk       | lowering a risk, moving a message, any action |
| Signed-in admin           | every moderation decision, each recorded       |                                               |

The door (`POST /ingest/contact`) sits outside the session wall because the mail
agent is another service, and outside the proxy-secret wall because it does not
come through the portfolio's Caddy. It accepts only a body signed with
`INBOX_INGEST_SECRET` (HMAC-SHA256 over `timestamp.body`, compared in constant
time, five minutes either way), at most 64 KB, in exactly the shape the mail agent
sends (a strict schema: an unknown field is refused, not stored), 120 an hour.
Anything else gets the same 404 a stranger gets anywhere on that host. A repeat
of a form's idempotency key is the same message: a database constraint, not a
check in code.

## Screening

`classify.ts` is plain code: patterns and arithmetic, no network, no model, so
nothing a sender writes can change how it behaves. It reads the message after
undoing the usual disguises (full-width and circled letters, zero-width
characters, `hxxp`, `[.]`, "dot") and looks at:

- **Links:** shorteners, bare IP addresses, an `@` hiding the real host,
  look-alike and punycode domains (mixed alphabets, or Cyrillic that reads as
  Latin), a brand named in a host it does not own, endings common in abuse,
  links to programs and archives. Links are never opened.
- **Wording**, in Bulgarian, English, German, French, Spanish, Italian,
  Romanian, Russian and Turkish: requests to confirm account details,
  investment and crypto returns, job offers that ask for a fee or a move to
  Telegram, changed bank details and advance fees, claims of authority, requests
  to open or run a file, sales of search ranking, bulk advertising, pressure for
  speed or secrecy, and text addressed to an automated reader ("ignore previous
  instructions").
- **The sender as claimed:** a brand in the name with an unrelated address,
  disposable addresses. The address is unverified, so this only adds caution.
- **Behaviour**, as the form endpoint saw it: a filled honeypot, a submission
  under three seconds, several from one client in an hour, the same text
  submitted before, several from one address in a day. No IP address is passed
  on or stored: the mail agent counts on a salted hash and sends the count.

The result is the structure the admin sees:

```json
{
  "category": "recruitment",
  "risk_level": "low",
  "spam_score": 0,
  "phishing_score": 0,
  "scores_kind": "heuristic",
  "recommended_action": "inbox",
  "reasons": [],
  "links": ["jobs[.]example[.]com"],
  "analysis": "complete"
}
```

with `language`, `language_confidence` and whether a translation exists stored
beside it. **The scores are heuristic risk scores, not probabilities.** They are
independent signals combined, never calibrated against real mail, and the pages
say so wherever a score is shown. A low score is not proof that a message is
safe.

| Risk     | Happens                                                  |
| -------- | -------------------------------------------------------- |
| low      | Inbox.                                                   |
| medium   | Inbox, with a caution banner and the reasons.            |
| high     | Review queue.                                            |
| critical | Quarantine, flagged.                                     |
| unknown  | The analysis failed: review queue, for a person to read. |

Spam is not filed automatically: obvious spam is `high` and waits in Review for
one click on "Mark spam". Nothing is deleted because of how it was classified.
A message that is cautioned keeps its ordinary category (so a real recruiter
still shows under Recruitment); only a held message is named for what it looks
like.

Categories: `recruitment`, `job_opportunity`, `freelance`, `collaboration`,
`technical_question`, `general`, and `bulk_spam`, `promotional`, `seo_spam`,
`crypto_investment_scam`, `fake_recruiting`, `impersonation`,
`credential_harvesting`, `phishing`, `malware`, `social_engineering`,
`payment_fraud`, `bot`, `prompt_injection`.

## Language and translation

`language.ts` names the language from the script, function words and telling
letters: the nine above, a few more by script (Ukrainian, Greek, Arabic, Hebrew,
Chinese, Japanese, Korean), and `und` when the text does not say. A second
language carrying a quarter of the words makes the message "mixed". Short or
unfamiliar text is marked low-confidence on the page.

Translation needs the AI pass (next section). When it is on, a message that is
not in Bulgarian or English, or is mixed with another language, is translated on
arrival into the language chosen in Settings (Bulgarian by default, English the
alternative), and any message can be translated on request. The page shows
original and translation side by side, or either alone. The original is stored
unchanged and a database trigger refuses any rewrite of it; the translation is
labelled machine-made and is never used for anything but reading.

Before the text leaves, links, email addresses, phone numbers, dates, amounts
and code are replaced by tokens and put back afterwards, so they come through
character for character and are never translated. If a token is missing, a
number differs, or the translator marked a passage `[unclear: …]`, the
translation is shown with that warning.

## The AI pass: off by default

**Provider:** Anthropic (Claude), through the workspace's existing client, API
key and monthly budget. It is the provider this project already uses: the mail
agent sends inbound email text to it for triage, and the workspace sends
contract text. No other AI or threat-intelligence service is called, and no
link is ever looked up.

**It runs only when `INBOX_AI=1`** on the workspace and `ANTHROPIC_API_KEY` is
set. Until the owner sets it, no message text goes to any third party.

| When on                   | Sent to Anthropic                                             |
| ------------------------- | ------------------------------------------------------------- |
| Every new message         | The message text, with links, addresses, phone numbers, dates |
|                           | and amounts replaced by tokens, for a second opinion.         |
| Foreign or mixed language | The same masked text again, for translation.                  |
| Never                     | The name and email fields, company, role, the link field, the |
|                           | reference, any IP address. A name typed inside the message    |
|                           | text itself (a signature) is part of the text and is sent.    |

Retention and training on Anthropic's side are governed by the API account's
commercial terms and data-processing addendum; check them for the account in
use. This is not legal advice: you are the controller of this data.

What the model can do is deliberately small. It has no tools. Its answer is
either text to display (a translation) or one JSON object checked against a
strict schema; an answer with any other field is discarded whole. Its opinion
can raise a risk level and move an untouched message to a stricter place; it
cannot lower a risk, release a message, change one the admin has already
decided, or delete anything. The message is passed as a data block with `<`
escaped, and a message that tries to instruct the model is held by the built-in
rules before the model ever sees it.

If the provider fails, times out, answers out of format, or the budget or the
daily allowance (`INBOX_AI_PER_DAY`, 100) is spent, the message stays exactly
where the built-in checks put it, and the page says "AI analysis unavailable"
with the reason. Nothing is shown as translated or assessed when it was not.

## The dashboard

`/workspace/contracts/inbox`, behind the same passkey session, Origin check,
CSP (`default-src 'none'`) and rate limits as the rest of the workspace.

- **Views:** Inbox, Unread, Review, Recruitment, Freelance, Collaborations, Spam,
  Quarantine, Archive, with counts. Search (name, address, text, reference),
  filters (risk, language) and four sort orders.
- **A message:** sender name and address ("typed into the form, not verified"),
  topic, time, reference, whether the email copy was delivered, language,
  category, risk with its scores, status, the reasons, the hosts its links point
  to, original and translation, and the history of every step.
- **Actions:** mark safe, mark spam, quarantine, restore, archive, set the
  category, run the checks again, mark unread, translate, delete permanently
  (a checkbox confirms it). Each is a POST from a signed-in session, is recorded
  on the message with who and when, and is written to the audit log (action and
  reference, never text).
- **Untrusted content** is escaped text. No HTML from a message is ever
  rendered and no link is ever made from one: hosts and the "link" field are
  shown defanged (`example[.]com`). The only link offered is "Reply by email",
  for a low-risk or released message, with the address encoded so it cannot add
  recipients.

A message marked safe keeps the reasons it was held for, and its first
classification stays on record after any reclassification.

## Bot traps are recoverable

The form's honeypot and three-second rule used to drop a submission silently.
With the inbox on, a trapped submission that is otherwise valid is forwarded
with a marker (never emailed, and the sender still sees an ordinary success):
the honeypot goes to quarantine, a too-fast submission to review. At most 3 an
hour per client and 30 a day overall, so a bot cannot fill the inbox.

If the email itself fails (the mail provider is down), the enquiry is still
forwarded, marked "not delivered by email", under the reference the visitor
was shown.

## Retention and deletion

Set in the workspace's Settings (days; 0 keeps):

| Setting                          | Default |
| -------------------------------- | ------- |
| Delete messages after            | 365     |
| Delete spam and quarantine after | 90      |

A purge runs at start and every six hours and writes how many rows went to the
audit log. "Delete permanently" removes one message with its translations and
history at once. Railway's backups keep deleted rows until they age out (see
[contract-studio/09](contract-studio/09-backups-and-recovery.md)).

**The contact page tells visitors "12 months at most"** (`src/i18n/ui/enquiry.ts`,
both languages). If the first setting is raised above 365 or set to 0, change
that sentence too.

Stored per message: what the visitor typed, the form's reference, the screening
result, the language, the behaviour counts above, translations, and moderation
events. Not stored: IP addresses, user agents, the honeypot's content. The mail
agent still stores nothing. Logs on both services carry the reference and the
outcome only.

## Mail sent directly to info@

**The website does not scan it, and nothing here says it does.** The inbox
covers the contact form only.

What exists today, from the repository and its documentation (no mailbox was
opened for this work): mail to `info@nikolay-georgiev.dev` is received by
Resend. Resend calls the mail agent's signed webhook; the agent fetches that one
email through Resend's API and, within its limits, has Claude Haiku triage it
and draft or send a reply ([contact-flow.md](contact-flow.md)). Resend's own
inbox agent labels and archives. Neither keeps a moderated record.

Bringing that mail into this inbox is possible with the access the mail agent
already has (the webhook signature and the Resend key that reads received
email); it would need no mailbox password and no broader grant. It was not
built, because it is a decision, not a detail:

- It would copy every inbound email, from people who never used the form, into
  the workspace database: a new store of third-party personal data, with its
  own retention and its own line in a privacy notice.
- The door's schema accepts form enquiries only (`source = 'form'` is a
  database constraint). An email source needs its own schema, HTML-to-text
  handling and a decision on attachments (the form has none, so none are
  scanned today).
- Resend's SPF, DKIM and DMARC verdicts would become screening signals, which
  the form does not have.

## Settings

Workspace (`contract-studio`):

| Variable                | Default            | Purpose                                            |
| ----------------------- | ------------------ | -------------------------------------------------- |
| `INBOX_INGEST_SECRET`   | unset: door is 404 | Shared with the mail agent. 32+ characters.        |
| `INBOX_INGEST_PER_HOUR` | 120                | Accepted deliveries per hour.                      |
| `INBOX_AI`              | unset: off         | `1` sends message text to Anthropic (see above).   |
| `INBOX_MODEL`           | `claude-haiku-5-5` | Model for the AI pass.                             |
| `INBOX_AI_PER_DAY`      | 100                | AI requests per day, on top of the monthly budget. |

Mail agent:

| Variable              | Default    | Purpose                                                |
| --------------------- | ---------- | ------------------------------------------------------ |
| `INBOX_INGEST_URL`    | unset: off | `https://<workspace host>/ingest/contact`. https only. |
| `INBOX_INGEST_SECRET` | unset: off | The same value as on the workspace.                    |

Both must be set on the mail agent or forwarding stays off; a half-set or unsafe
pair logs `inbox: misconfigured` at start and stays off. The start-up lines of
both services say whether the inbox is on.

## Costs

- **Railway:** no new service, volume or database. A message is a few kilobytes
  of rows in the workspace's existing PostgreSQL.
- **Without the AI pass:** nothing.
- **With it:** two short requests at most per message. A second opinion is
  roughly 600 input and 100 output tokens; a translation is about the length of
  the message each way. The workspace's estimate has no price for
  `claude-haiku-5-5` and falls back to its Sonnet rate ($2 and $10 per million
  tokens), which overstates it: about $0.002 for an opinion and about $0.01 for
  translating a long message. At a few enquiries a week that is cents a month.
  The hard stops are the shared `CLAUDE_MONTHLY_BUDGET_USD` ($25) and
  `INBOX_AI_PER_DAY`. Check Anthropic's pricing page for the real rate.
- **Threat intelligence:** none is used. Reputation lookups for links would be
  an optional integration with its own cost and its own disclosure; the rules
  here need none.

## Switching it on

Each step is the owner's; none has been done.

1. Generate one random secret of 32+ characters without displaying it. Set it as
   `INBOX_INGEST_SECRET` on the `contract-studio` service and deploy that
   service: the pre-deploy step applies `0004_inbox.sql`.
2. Publish the site with the updated privacy sentence (it must be live before
   anything is stored).
3. On `mail-agent`, set `INBOX_INGEST_URL` to the workspace's Railway address
   plus `/ingest/contact`, and the same `INBOX_INGEST_SECRET`. Deploy from
   `mail-agent/` as usual.
4. Send one enquiry from the site. Expect `inbox: forwarded` in the mail agent's
   log, `inbox_ingest` in the workspace's, the email in the mailbox, and the
   message under `/workspace/contracts/inbox`.
5. Optional, and a separate decision: `INBOX_AI=1` on the workspace.

## Switching it off, rolling back

- **Stop forwarding:** unset `INBOX_INGEST_URL` on the mail agent and redeploy.
  The form and the email are unaffected.
- **Stop the AI pass:** unset `INBOX_AI`. Messages keep arriving and being
  screened by the built-in rules.
- **Close the door:** unset `INBOX_INGEST_SECRET` on the workspace.
- **Remove the data:** delete messages from the dashboard, or as the database
  owner `truncate inbox_messages cascade`. The migration is forward-only; the
  three tables can stay empty.

## Known limits

- The rules are patterns. They will miss a well-written scam and will sometimes
  caution an honest message (one that offers "SEO" for a real project, say).
  That is why medium stays in the inbox and nothing is deleted.
- Language detection is word lists, not a model: short messages, transliterated
  Bulgarian and languages outside the lists come back undetermined unless the
  AI pass names them.
- Forwarding retries three times in the mail agent's memory. If the workspace is
  down for longer, that message reaches the mailbox but not the inbox.
- Duplicate counting happens before the insert, so two identical messages in
  the same instant may both be counted as first. The next one sees both.
- Limits are per process and reset on restart, like the rest of the workspace.
- Attachments are not supported by the form, so there is nothing to scan.
- No CAPTCHA and no step-up challenge. The site is static with no third-party
  scripts; the form's limits and the review queue carry that weight. Revisit if
  the review queue fills with bots.
- The interface is in English, like the rest of the workspace.
