// The inbox's pages. Everything a sender typed reaches the page through `html`,
// which escapes it: no raw HTML, and no live link is ever made from message
// text. Hosts found in a message are shown defanged (classify.ts).
import { html, raw } from 'hono/html';
import { BASE } from '../config.ts';
import { badge, empty, select, table } from '../views.ts';
import { CATEGORIES, type Classification } from './classify.ts';
import { languageName } from './language.ts';
import {
  eventsFor,
  PAGE_SIZE,
  translationsFor,
  VIEWS,
  type ListQuery,
  type MessageRow,
  type View,
} from './store.ts';

const VIEW_LABELS: Record<View, string> = {
  inbox: 'Inbox',
  unread: 'Unread',
  review: 'Review',
  recruitment: 'Recruitment',
  freelance: 'Freelance',
  collaborations: 'Collaborations',
  spam: 'Spam',
  quarantine: 'Quarantine',
  archive: 'Archive',
};
const KIND: Record<MessageRow['kind'], string> = {
  general: 'General question',
  project: 'Project',
  opportunity: 'Job or collaboration',
  other: 'Something else',
};
const words = (value: string) => value.replace(/_/g, ' ');
const label = (value: string) =>
  words(value)
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/^Seo\b/, 'SEO');

const when = (value: Date | string) => {
  const iso = new Date(value).toISOString();
  return html`<time datetime="${iso}">${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC</time>`;
};
// Shape plus word, never colour alone; low risk is the quiet default.
const risk = (level: string) => badge(`${level}_risk`);
const href = (query: Partial<ListQuery>) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query))
    if (value && !(key === 'page' && value === 1) && !(key === 'sort' && value === 'newest'))
      params.set(key, String(value));
  const text = params.toString();
  return `${BASE}/inbox${text ? `?${text}` : ''}`;
};

// The ledger, which the stylesheet turns into a stack on a phone.
const stacked = (headers: string[], rows: Parameters<typeof table>[1]) =>
  html`<div class="inbox-list">${table(headers, rows)}</div>`;

const SCREENING_NOTE =
  'Automated screening. The scores are heuristic risk scores, not probabilities: a low score does not prove a message is safe, and a high one does not prove it is malicious.';

export function listView(
  query: ListQuery,
  rows: MessageRow[],
  more: boolean,
  counts: Record<View, number>,
  languages: string[],
) {
  const tabs = (Object.keys(VIEWS) as View[]).map(
    (view) =>
      html`<li>
        <a href="${href({ view })}" ${view === query.view ? raw('aria-current="page"') : ''}
          >${VIEW_LABELS[view]} <span class="count">${counts[view] ?? 0}</span></a
        >
      </li>`,
  );
  return html`
    <div class="bar"><h1>${VIEW_LABELS[query.view]}</h1></div>
    <nav class="tabs" aria-label="Inbox views">
      <ul role="list">
        ${tabs}
      </ul>
    </nav>
    <form method="get" action="${BASE}/inbox" class="filters" role="search">
      <input type="hidden" name="view" value="${query.view}" />
      <label
        >Search
        <input
          type="search"
          name="q"
          value="${query.q}"
          maxlength="200"
          placeholder="Name, address, text or reference"
      /></label>
      ${select(
        'Risk',
        'risk',
        [
          ['', 'Any'],
          ['low', 'Low'],
          ['medium', 'Medium'],
          ['high', 'High'],
          ['critical', 'Critical'],
          ['unknown', 'Unknown'],
        ],
        query.risk,
      )}
      ${select('Language', 'lang', [['', 'Any'], ...languages.map((code): [string, string] => [code, languageName(code)])], query.lang)}
      ${select(
        'Sort',
        'sort',
        [
          ['newest', 'Newest first'],
          ['oldest', 'Oldest first'],
          ['risk', 'Highest risk first'],
          ['sender', 'Sender'],
        ],
        query.sort,
      )}
      <button>Apply</button>
    </form>
    ${
      rows.length
        ? stacked(
            ['From', 'Message', 'Category', 'Risk', 'Language', 'Received'],
            rows.map(
              (m) =>
                html`<tr class="${m.read_at ? '' : 'unread'}">
                  <td>
                    <a href="${BASE}/inbox/${m.id}">${m.name}</a>${
                      m.read_at ? '' : html` <span class="visually-hidden">(unread)</span>`
                    }<br /><small>${m.email}</small>
                  </td>
                  <td class="snippet">
                    <span class="label">${KIND[m.kind]}</span><br />${m.body.slice(0, 140)}${
                      m.body.length > 140 ? '…' : ''
                    }
                  </td>
                  <td>${label(m.category)}</td>
                  <td>${risk(m.risk_level)}</td>
                  <td>${languageName(m.language)}</td>
                  <td>${when(m.received_at)}</td>
                </tr>`,
            ),
          )
        : empty(query.q || query.risk || query.lang ? 'Nothing matches.' : 'Nothing here.')
    }
    <p class="pager">
      ${query.page > 1 ? html`<a href="${href({ ...query, page: query.page - 1 })}">Newer</a>` : ''}
      ${more ? html`<a href="${href({ ...query, page: query.page + 1 })}">Older</a>` : ''}
      <span class="muted"
        >${rows.length ? `Up to ${PAGE_SIZE} a page.` : ''} ${SCREENING_NOTE}</span
      >
    </p>
  `;
}

const reasons = (c: Classification) =>
  c.reasons.length
    ? html`<ul class="reasons">
        ${c.reasons.map((reason) => html`<li>${reason}</li>`)}
      </ul>`
    : html`<p class="muted">Nothing was flagged.</p>`;

const scores = (c: Classification) =>
  html`<span class="mono"
      >spam ${c.spam_score.toFixed(2)} · phishing ${c.phishing_score.toFixed(2)}</span
    >
    <small>heuristic, not probabilities</small>`;

const action = (id: string, name: string, text: string, className = '') =>
  html`<form method="post" action="${BASE}/inbox/${id}/action">
    <input type="hidden" name="action" value="${name}" />
    <button class="${className}">${text}</button>
  </form>`;

// The sender's words, part by part, as plain text.
function original(m: MessageRow) {
  const f = m.fields;
  const parts: [string, string | undefined][] =
    m.kind === 'project'
      ? [
          ['What they are building', f.objective],
          ['Help needed, in their words', f.helpNote],
          ['What a consultation should achieve', f.meeting],
        ]
      : [['Message', f.message]];
  return parts
    .filter(([, text]) => text?.trim())
    .map(
      ([title, text]) =>
        html`${parts.length > 1 ? html`<h4>${title}</h4>` : ''}
          <p class="msg-text">${text}</p>`,
    );
}

export function messageView(
  m: MessageRow,
  translations: Awaited<ReturnType<typeof translationsFor>>,
  events: Awaited<ReturnType<typeof eventsFor>>,
  options: {
    show: 'both' | 'original' | 'translation';
    aiEnabled: boolean;
    translateTo: 'bg' | 'en';
  },
) {
  const c = m.classification;
  const first = m.classification_original;
  const changed = JSON.stringify(c) !== JSON.stringify(first);
  const translation =
    translations.find((t) => t.target_lang === options.translateTo) ?? translations[0];
  const show = translation ? options.show : 'original';
  const held = m.status === 'quarantine' || m.status === 'review' || m.status === 'spam';
  const trusted = m.risk_level === 'low' || Boolean(m.marked_safe_at);
  const f = m.fields;
  const toggle = (value: typeof show, text: string) =>
    html`<li>
      <a
        href="${BASE}/inbox/${m.id}?show=${value}"
        ${show === value ? raw('aria-current="true"') : ''}
        >${text}</a
      >
    </li>`;

  return html`
    <div class="bar">
      <h1>${m.name}</h1>
      <div class="actions">
        ${m.status !== 'inbox' || !m.marked_safe_at ? action(m.id, 'mark_safe', 'Mark safe') : ''}
        ${m.status !== 'spam' ? action(m.id, 'mark_spam', 'Mark spam') : ''}
        ${m.status !== 'quarantine' ? action(m.id, 'quarantine', 'Quarantine') : ''}
        ${m.status !== 'inbox' ? action(m.id, 'restore', 'Restore') : ''}
        ${m.status !== 'archived' ? action(m.id, 'archive', 'Archive') : ''}
        ${action(m.id, 'mark_unread', 'Mark unread', 'ghost')}
      </div>
    </div>
    ${
      m.status === 'quarantine'
        ? html`<p class="banner bad" role="status">
            Quarantined. Do not follow its links or reply before reading why below. It stays here
            until you decide; nothing was deleted.
          </p>`
        : m.risk_level === 'high' || m.risk_level === 'unknown'
          ? html`<p class="banner warn" role="status">
              ${
                m.risk_level === 'unknown'
                  ? 'The automated analysis could not run, so this message waits for you to read it.'
                  : 'Held for review: it looks unwanted or deceptive. The reasons are below.'
              }
            </p>`
          : m.risk_level === 'medium'
            ? html`<p class="banner warn" role="status">
                Caution: something in this message is worth a second look. The reasons are below.
              </p>`
            : ''
    }
    ${
      m.marked_safe_at
        ? html`<p class="banner ok" role="status">You marked this message safe.</p>`
        : ''
    }
    <dl class="facts">
      <dt>From</dt>
      <dd>${m.name}</dd>
      <dt>Email</dt>
      <dd>
        <span class="mono">${m.email}</span> <small>typed into the form, not verified</small>
        ${
          trusted
            ? html`<br /><a
                  rel="noopener noreferrer nofollow"
                  href="mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: your message (${m.reference})`)}"
                  >Reply by email</a
                >`
            : ''
        }
      </dd>
      <dt>Topic</dt>
      <dd>
        ${KIND[m.kind]}${f.company ? html` · ${f.company}` : ''}${f.role ? html` · ${f.role}` : ''}
        ${f.intent === 'consultation' ? html` · asked for a consultation` : ''}
        ${f.followUp ? html` · prefers ${f.followUp}` : ''}
        ${f.help?.length ? html`<br /><small>${f.help.map(words).join(', ')}</small>` : ''}
        ${f.stage ? html`<br /><small>stage: ${f.stage}</small>` : ''}
      </dd>
      ${
        f.url
          ? html`<dt>Link given</dt>
              <dd>
                <span class="mono inert-link">${f.url.replace(/\./g, '[.]')}</span>
                <small>shown so it cannot be clicked</small>
              </dd>`
          : ''
      }
      <dt>Received</dt>
      <dd>${when(m.received_at)} · <span class="mono">${m.reference}</span></dd>
      <dt>Email copy</dt>
      <dd>
        ${
          m.emailed
            ? 'Also delivered to the mailbox.'
            : m.signals.trap
              ? 'Not emailed: the form treated it as a bot.'
              : 'Not delivered by email: sending failed.'
        }
      </dd>
      <dt>Language</dt>
      <dd>
        ${languageName(m.language)}
        ${
          m.language_mixed.length > 1
            ? html` · mixed: ${m.language_mixed.map(languageName).join(', ')}`
            : ''
        }
        ${
          m.language === 'und' || m.language_confidence < 0.45
            ? html`<br /><small>Low confidence: the text is short, mixed or unfamiliar.</small>`
            : ''
        }
      </dd>
      <dt>Category</dt>
      <dd>${label(m.category)}</dd>
      <dt>Risk</dt>
      <dd>${risk(m.risk_level)} ${scores(c)}</dd>
      <dt>Status</dt>
      <dd>${badge(m.status)}</dd>
    </dl>

    <section>
      <h2>Why</h2>
      ${reasons(c)}
      ${
        c.links.length
          ? html`<p class="muted">
              Links point to: <span class="mono inert-link">${c.links.join(', ')}</span>
            </p>`
          : ''
      }
      ${
        changed
          ? html`<details>
              <summary>Original classification</summary>
              <p>${label(first.category)} · ${risk(first.risk_level)} ${scores(first)}</p>
              ${reasons(first)}
            </details>`
          : ''
      }
      <p class="muted">
        ${SCREENING_NOTE}
        ${
          m.ai_state === 'unavailable'
            ? html`<br />AI analysis unavailable: ${m.ai_note ?? 'no detail was recorded.'} The
                built-in checks above stand on their own.`
            : m.ai_state === 'pending'
              ? html`<br />AI analysis has not finished yet.`
              : m.ai_state === 'off'
                ? html`<br />AI analysis is off. Only the built-in checks ran.`
                : ''
        }
      </p>
    </section>

    <section class="message">
      <h2>Message</h2>
      ${
        translation
          ? html`<nav class="tabs" aria-label="Original or translation">
              <ul role="list">
                ${toggle('both', 'Side by side')} ${toggle('original', 'Original')}
                ${toggle('translation', 'Translation')}
              </ul>
            </nav>`
          : ''
      }
      <div class="msg-cols${show === 'both' ? ' both' : ''}">
        ${
          show !== 'translation'
            ? html`<article class="msg" lang="${m.language === 'und' ? '' : m.language}">
                <h3 class="label">Original · ${languageName(m.language)}</h3>
                ${original(m)}
              </article>`
            : ''
        }
        ${
          translation && show !== 'original'
            ? html`<article class="msg translation" lang="${translation.target_lang}">
                <h3 class="label">
                  Translation · ${languageName(translation.target_lang)} · machine-made
                </h3>
                <p class="msg-text">${translation.text}</p>
                ${
                  translation.notes.length
                    ? html`<ul class="reasons">
                        ${translation.notes.map((note) => html`<li>${note}</li>`)}
                      </ul>`
                    : ''
                }
                <p class="muted">
                  A reading aid from ${translation.provider} (${translation.model}). The original is
                  the message; check names, links, dates and amounts there.
                </p>
              </article>`
            : ''
        }
      </div>
      ${
        options.aiEnabled
          ? html`<form method="post" action="${BASE}/inbox/${m.id}/translate" class="inline-form">
              ${select(
                translation ? 'Translate again into' : 'Translate into',
                'to',
                [
                  ['bg', 'Bulgarian'],
                  ['en', 'English'],
                ],
                options.translateTo,
              )}
              <button>Translate</button>
            </form>`
          : html`<p class="muted">
              Translation is off. It needs INBOX_AI=1 and an Anthropic key, and sends the message
              text to Anthropic (docs/contact-inbox.md).
            </p>`
      }
    </section>

    <section>
      <h2>Reclassify</h2>
      <form method="post" action="${BASE}/inbox/${m.id}/action" class="inline-form">
        <input type="hidden" name="action" value="set_category" />
        ${select(
          'Category',
          'category',
          CATEGORIES.map((key): [string, string] => [key, label(key)]),
          m.category,
        )}
        <button>Set category</button>
      </form>
      ${action(m.id, 'reclassify', 'Run the checks again')}
      ${
        held
          ? html`<p class="muted">
              Running the checks again moves the message to wherever the result says. Use Mark safe
              to release it yourself.
            </p>`
          : ''
      }
    </section>

    <section>
      <h2>History</h2>
      ${table(
        ['When', 'What', 'Moved'],
        events.map(
          (e) =>
            html`<tr>
              <td>${when(e.at)}</td>
              <td>
                ${label(e.action)}<br /><small>${e.actor === 'admin' ? 'you' : 'automatic'}</small>
              </td>
              <td>
                ${e.from_status !== e.to_status && e.to_status ? `${e.from_status ?? 'new'} → ${e.to_status}` : '—'}
              </td>
            </tr>`,
        ),
      )}
    </section>

    <form method="post" action="${BASE}/inbox/${m.id}/delete" class="danger form">
      <label class="check"
        ><input type="checkbox" name="confirm" required /> Delete this message, its translation and
        its history for good. This cannot be undone.</label
      >
      <button>Delete permanently</button>
    </form>
  `;
}
