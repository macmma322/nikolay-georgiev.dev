// Screens one contact-form message. Pure and dependency-free: patterns and
// arithmetic only, so nothing a sender writes can change how it behaves, and
// every flag comes with the reason a person can check.
//
// The two scores are heuristic risk scores (independent signals combined as
// 1 - Π(1 - weight)), not calibrated probabilities. A low score is not proof
// that a message is safe; a high one is not proof that it is malicious.
import { domainToUnicode } from 'node:url';

export const LEGIT = [
  'recruitment',
  'job_opportunity',
  'freelance',
  'collaboration',
  'technical_question',
  'general',
] as const;
export const UNWANTED = [
  'bulk_spam',
  'promotional',
  'seo_spam',
  'crypto_investment_scam',
  'fake_recruiting',
  'impersonation',
  'credential_harvesting',
  'phishing',
  'malware',
  'social_engineering',
  'payment_fraud',
  'bot',
  'prompt_injection',
] as const;
export const CATEGORIES = [...LEGIT, ...UNWANTED] as const;
export type Category = (typeof CATEGORIES)[number];
export const RISKS = ['low', 'medium', 'high', 'critical', 'unknown'] as const;
export type Risk = (typeof RISKS)[number];
export type Action = 'inbox' | 'inbox_with_caution' | 'review' | 'quarantine';

export type ClassifyInput = {
  kind: 'general' | 'project' | 'opportunity' | 'other';
  name: string;
  email: string;
  company?: string | undefined;
  role?: string | undefined;
  url?: string | undefined;
  body: string;
  signals?: {
    /** Set by the form endpoint when a bot trap fired. */
    trap?: 'honeypot' | 'fast' | null | undefined;
    /** Submissions from the same (hashed) client in the last hour. */
    clientHits?: number | undefined;
    /** Earlier messages with the same text. */
    duplicates?: number | undefined;
    /** Earlier messages from the same address in the last day. */
    senderRecent?: number | undefined;
  };
};

export type Classification = {
  category: Category;
  risk_level: Risk;
  /** Heuristic, 0 to 1. See the note at the top of this file. */
  spam_score: number;
  phishing_score: number;
  scores_kind: 'heuristic';
  recommended_action: Action;
  reasons: string[];
  /** Hosts of every link found, written so they cannot be clicked. */
  links: string[];
  analysis: 'complete' | 'unavailable';
};

// ---------------------------------------------------------------- text ----

// Soft hyphen, zero-width and bidi controls, word joiners, BOM: built from code
// points so the source itself carries no invisible characters.
const INVISIBLE = new RegExp(
  `[${[
    [0xad, 0xad],
    [0x200b, 0x200f],
    [0x202a, 0x202e],
    [0x2060, 0x2064],
    [0xfeff, 0xfeff],
  ]
    .map(([from, to]) => `${String.fromCodePoint(from!)}-${String.fromCodePoint(to!)}`)
    .join('')}]`,
  'g',
);
// Full-width, circled and mathematical letters: Latin text dressed as symbols.
const DISGUISED = new RegExp(
  `[${[
    [0xff01, 0xff5e],
    [0x24b6, 0x24e9],
    [0x1d400, 0x1d7ff],
  ]
    .map(([from, to]) => `${String.fromCodePoint(from!)}-${String.fromCodePoint(to!)}`)
    .join('')}]`,
  'u',
);

/** What the sender would have the reader see: full-width and hidden characters undone. */
export function normalise(text: string) {
  const hidden = INVISIBLE.test(text);
  INVISIBLE.lastIndex = 0;
  const plain = text.normalize('NFKC').replace(INVISIBLE, '');
  // NFKC also folds harmless things ("…", "№"); only real disguises are flagged.
  return { plain, hidden, folded: DISGUISED.test(text) };
}

/** Undoes the usual ways of writing a link so that filters miss it. */
export function deobfuscate(text: string) {
  const out = text
    .replace(/\bh(?:xx|\*\*|tt)ps?(?=\s*(?::|\[:\])\s*\/\/)/gi, (m) =>
      /s$/i.test(m) ? 'https' : 'http',
    )
    .replace(/\[:\]/g, ':')
    .replace(/\s*(?:\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\))\s*/gi, '.')
    .replace(/(?<=[a-z0-9])\s+dot\s+(?=(?:com|net|org|io|ru|info|biz|xyz|top|co)\b)/gi, '.')
    .replace(/:\s*\/\s*\//g, '://');
  return { text: out, changed: out !== text };
}

const defang = (host: string) => host.replace(/\./g, '[.]');

// ---------------------------------------------------------------- links ----

const SHORTENERS = new Set(
  'bit.ly tinyurl.com t.co goo.gl is.gd cutt.ly rb.gy ow.ly buff.ly shorturl.at tiny.cc rebrand.ly t.ly s.id v.gd clck.ru vk.cc qr.ae lnk.to shorte.st adf.ly bl.ink short.io tiny.one'.split(
    ' ',
  ),
);
const RISKY_TLDS = new Set(
  'zip mov top xyz click tk ml ga cf gq work icu cam rest country kim loan men'.split(' '),
);
const EXECUTABLE =
  /\.(?:exe|scr|bat|cmd|com|msi|vbs|vbe|js|jse|wsf|jar|apk|dmg|iso|img|lnk|hta|ps1|pif|cpl)$/i;
const ARCHIVE = /\.(?:zip|rar|7z|gz|tgz|cab|ace|docm|xlsm|pptm|dotm)$/i;
// A brand named inside a host that the brand does not own.
const BRANDS: Record<string, string[]> = {
  paypal: ['paypal.com'],
  microsoft: ['microsoft.com', 'live.com', 'office.com'],
  office365: ['office.com', 'microsoft.com'],
  outlook: ['outlook.com', 'live.com', 'office.com'],
  google: ['google.com', 'google.bg', 'withgoogle.com', 'goo.gl'],
  apple: ['apple.com'],
  icloud: ['icloud.com', 'apple.com'],
  amazon: ['amazon.com', 'amazon.de', 'amazon.co.uk', 'aws.amazon.com'],
  linkedin: ['linkedin.com'],
  github: ['github.com', 'github.io'],
  facebook: ['facebook.com'],
  instagram: ['instagram.com'],
  binance: ['binance.com'],
  coinbase: ['coinbase.com'],
  revolut: ['revolut.com'],
  dhl: ['dhl.com', 'dhl.de'],
  netflix: ['netflix.com'],
};
// Cyrillic and Greek letters that pass for Latin ones at a glance.
const LOOKALIKE = /^[аеорсухіјѕӏԁɡοανρτυϲ\d-]+$/u;
const scriptsOf = (label: string) =>
  ['Latin', 'Cyrillic', 'Greek'].filter((script) =>
    new RegExp(`\\p{Script=${script}}`, 'u').test(label),
  );
const registrable = (host: string) => {
  const parts = host.split('.');
  const wide = parts.length > 2 && /^(?:co|com|org|net|gov|ac)$/.test(parts.at(-2) ?? '');
  return parts.slice(wide ? -3 : -2).join('.');
};

type Flag = { weight: number; reason: string; family: Family };
type Family =
  | 'phishing'
  | 'credential_harvesting'
  | 'malware'
  | 'payment_fraud'
  | 'crypto_investment_scam'
  | 'fake_recruiting'
  | 'impersonation'
  | 'prompt_injection'
  | 'social_engineering'
  | 'seo_spam'
  | 'promotional'
  | 'bulk_spam'
  | 'bot';
const SPAM_FAMILIES = new Set<Family>(['seo_spam', 'promotional', 'bulk_spam', 'bot']);

const URL_PATTERN =
  /\b(?:https?:\/\/|www\.)[^\s<>"'`]+|(?<![@\p{L}\p{N}.-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+(?:xn--[a-z0-9-]{2,}|[\p{L}]{2,18})(?::\d{2,5})?(?:\/[^\s<>"'`]*)?/giu;
// A bare "word.word" is read as a link only with an ending in real use, so
// "node.js" or a missing space after a full stop is not one.
const KNOWN_TLDS = new Set(
  `com net org io dev app ai co me info biz eu bg de fr es it ro ru tr uk us ca au nl be ch at pl cz gr se no dk fi pt ie in cn jp kr br mx
   online site store tech club shop pro link live cloud page ly gl gd cc to tv ws su ae id st ink one рф бг
   ${[...RISKY_TLDS].join(' ')}`.split(/\s+/),
);
const TECH_NAMES = new Set(['asp.net', 'vb.net', 'ado.net', 'ml.net', 'socket.io']);

export function findLinks(text: string) {
  const found = new Map<string, URL>();
  // Email addresses are not links; the sender's own domain is judged separately.
  // (An "@" inside a link, after "//", is a disguise and stays.)
  const body = text.replace(
    /(?<!:\/\/[^\s/@]*)(?<![^\s<>()"',;:/@])[^\s<>()"',;:/@]+@[^\s<>()"',;:/@]+\.[^\s<>()"',;:/@]+/g,
    ' ',
  );
  for (const match of body.match(URL_PATTERN) ?? []) {
    const raw = match.replace(/[.,;:!?)\]}»”'"]+$/u, '');
    const schemed = /^https?:\/\//i.test(raw);
    try {
      const url = new URL(schemed ? raw : `http://${raw}`);
      const host = url.hostname.toLowerCase();
      const tld = host.split('.').at(-1) ?? '';
      const bare = !schemed && !/^www\./i.test(raw);
      const numeric = /^\[|^[\d.]+$/.test(host);
      if (bare && !numeric && !tld.startsWith('xn--') && !KNOWN_TLDS.has(tld)) continue;
      if (bare && TECH_NAMES.has(host)) continue;
      if (host.includes('.') || numeric) found.set(url.href, url);
    } catch {
      /* not a link after all */
    }
  }
  return [...found.values()];
}

function linkFlags(url: URL, rawText: string): Flag[] {
  const flags: Flag[] = [];
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  const shown = defang(domainToUnicode(host) || host);
  const add = (weight: number, reason: string, family: Family = 'phishing') =>
    flags.push({ weight, reason: `${reason} (${shown})`, family });
  const tld = host.split('.').at(-1) ?? '';

  if (/^\[.*\]$|^\d{1,3}(?:\.\d{1,3}){3}$|^\d+$|^0x[0-9a-f]+$/i.test(host))
    add(0.45, 'Link points at a bare IP address instead of a named site');
  if (url.username || url.password)
    add(0.55, 'Link hides its real host behind an "@": the part before it is not the site');
  if (SHORTENERS.has(host) || SHORTENERS.has(registrable(host)))
    add(0.3, 'Shortened link: its destination cannot be seen');
  if (url.port && !['80', '443'].includes(url.port)) add(0.15, 'Link uses an unusual port');
  if (RISKY_TLDS.has(tld)) add(0.2, 'Link uses a domain ending often seen in abuse');

  for (const label of host.split('.')) {
    if (!label.startsWith('xn--')) continue;
    const unicode = domainToUnicode(label);
    const mixed = scriptsOf(unicode).length > 1;
    const asciiTld = /^[a-z]+$/.test(tld);
    if (mixed || (asciiTld && LOOKALIKE.test(unicode)))
      add(0.65, 'Look-alike domain: letters from another alphabet imitate a Latin name');
    else if (asciiTld) add(0.2, 'Internationalised domain name: check the spelling carefully');
    break;
  }
  if (/xn--/i.test(rawText) && host.includes('xn--'))
    add(0.3, 'Domain written in raw punycode, which hides how it reads');

  const home = registrable(host);
  for (const [brand, domains] of Object.entries(BRANDS)) {
    if (!host.replace(/-/g, '.').split('.').includes(brand)) continue;
    if (!domains.some((domain) => host === domain || host.endsWith(`.${domain}`)))
      add(0.45, `Link names ${brand} but belongs to another site, ${defang(home)}`);
    break;
  }

  const path = decodeURIComponent(url.pathname.replace(/%(?![0-9a-f]{2})/gi, '%25'));
  if (EXECUTABLE.test(path)) add(0.65, 'Link downloads a program', 'malware');
  else if (ARCHIVE.test(path))
    add(0.3, 'Link downloads an archive or a macro-enabled document', 'malware');
  return flags;
}

// ------------------------------------------------------------- patterns ----

type Rule = { family: Family; weight: number; max: number; reason: string; patterns: RegExp[] };
const rule = (
  family: Family,
  weight: number,
  max: number,
  reason: string,
  ...patterns: RegExp[]
): Rule => ({ family, weight, max, reason, patterns });

// English first, then bg, de, fr, es, it, ro, ru, tr. Each pattern is one
// independent sighting; a rule counts at most `max` of them.
const RULES: Rule[] = [
  rule(
    'credential_harvesting',
    0.5,
    2,
    'Asks the reader to confirm, verify or re-enter account details',
    /\b(?:verify|confirm|validate|update|restore)\s+(?:your\s+)?(?:account|identity|password|login|credentials|mailbox|billing)/i,
    /\b(?:account|mailbox|profile)\s+(?:has been|was|will be|is)\s+(?:suspended|locked|disabled|limited|deactivated|closed)/i,
    /\b(?:reset your password|unusual (?:sign[- ]?in|activity)|security alert|log ?in (?:here|now) to|re-?validate|mailbox (?:is )?(?:full|over quota))/i,
    /потвърд(?:ете|и)\s+(?:ваш(?:ия|ата)\s+|сво(?:я|ята)\s+)?(?:акаунт|профил|парола|самоличност)|акаунтът\s+ви\s+(?:е|ще бъде)\s+(?:блокиран|спрян|ограничен)|въведете\s+(?:паролата|данните)\s+си/i,
    /konto\s+(?:wurde\s+)?(?:gesperrt|eingeschränkt|deaktiviert)|bestätigen\s+sie\s+ihr(?:e|en)?\s+(?:konto|passwort|identität|zugangsdaten)|passwort\s+(?:zurücksetzen|bestätigen)/i,
    /vérifi(?:ez|er)\s+votre\s+(?:compte|identité)|compte\s+(?:a été\s+|est\s+)?(?:suspendu|bloqué|limité)|confirmez\s+votre\s+mot de passe/i,
    /verifi(?:que|ca)\s+(?:su|tu)\s+cuenta|cuenta\s+(?:ha sido\s+|fue\s+)?(?:suspendida|bloqueada|limitada)|confirm[ea]\s+(?:su|tu)\s+contraseña/i,
    /verifica\s+il\s+(?:tuo|suo)\s+account|account\s+(?:è stato\s+)?(?:sospeso|bloccato|limitato)|conferma\s+la\s+(?:tua\s+|sua\s+)?password/i,
    /verifica(?:ți|ti)?\s+contul|contul?\s+(?:dvs\.?\s+)?(?:a fost\s+)?(?:suspendat|blocat|limitat)|confirma(?:ți|ti)?\s+parola/i,
    /подтвердите\s+(?:ваш\s+|свой\s+|вашу\s+)?(?:аккаунт|пароль|личность|учетную запись)|аккаунт\s+(?:был\s+|будет\s+)?(?:заблокирован|приостановлен|ограничен)|введите\s+(?:пароль|данные)/i,
    /hesabınız(?:ı)?\s+(?:doğrulayın|askıya alındı|kilitlendi|kısıtlandı)|şifrenizi\s+(?:doğrulayın|sıfırlayın|onaylayın|girin)/i,
  ),
  rule(
    'crypto_investment_scam',
    0.6,
    2,
    'Promotes an investment or cryptocurrency return',
    /\b(?:guaranteed|risk[- ]free)\s+(?:returns?|profits?|income)|double\s+your\s+(?:money|investment|bitcoin|crypto)|\d+\s?%\s+(?:daily|weekly|per day|a day|per week)|passive income|investment (?:opportunity|platform|plan)/i,
    /\b(?:bitcoin|btc|ethereum|usdt|crypto(?:currency)?|forex|binary options)\b[^.!?\n]{0,80}\b(?:profits?|returns?|invest|earn|trading (?:bot|signals?|platform)|mining)/i,
    /\b(?:seed phrase|wallet (?:recovery|address|verification)|recover(?:y of)?\s+(?:your\s+)?(?:lost|stolen)\s+(?:funds|crypto|bitcoin))/i,
    /гарантиран[аи]?\s+(?:печалб|доходност)|пасивен доход|удво(?:и|ете)\s+парите|инвестира(?:й|йте|ш)[^.!?\n]{0,60}(?:крипто|биткойн)/i,
    /garantierte\s+(?:rendite|gewinne?)|passives einkommen|krypto[^.!?\n]{0,60}(?:investi|gewinn|rendite)/i,
    /rendement\s+garanti|revenu\s+passif|investi(?:r|ssez)[^.!?\n]{0,60}(?:crypto|bitcoin)/i,
    /ganancias\s+garantizadas|ingresos\s+pasivos|inver(?:tir|sión)[^.!?\n]{0,60}(?:cripto|bitcoin)/i,
    /guadagni\s+garantiti|reddito\s+passivo|invest[^.!?\n]{0,60}(?:cripto|bitcoin)/i,
    /profit\s+garantat|venit\s+pasiv|investi[^.!?\n]{0,60}(?:crypto|bitcoin)/i,
    /гарантированн(?:ый|ая|ую|ой)\s+(?:доход|прибыль)|пассивный доход|инвестир[^.!?\n]{0,60}(?:крипт|биткоин)|удво(?:ить|им|йте)\s+(?:ваши\s+)?(?:деньги|вложения)/i,
    /garantili\s+(?:kazanç|getiri)|pasif gelir|kripto[^.!?\n]{0,60}(?:yatırım|kazanç)/i,
  ),
  rule(
    'fake_recruiting',
    0.4,
    3,
    'Reads like a job offer that asks for money, documents or a move to a private chat',
    /\b(?:no|without)\s+(?:experience|interview)\s+(?:needed|required|necessary)|\b(?:earn|make|get paid)\s+(?:up to\s+)?[$€£]\s?\d[\d,.]*\s*(?:per|a|\/)\s*(?:day|hour|week)/i,
    /\b(?:registration|training|equipment|processing|onboarding|placement|visa)\s+fee\b|\bpay\s+(?:a|the|an)\s+(?:deposit|fee)\b/i,
    /\bsend\s+(?:us\s+|me\s+)?(?:a\s+(?:copy|photo|scan)\s+of\s+)?your\s+(?:bank|card|passport|id\b|ssn|social security)/i,
    /\b(?:contact|message|reach|text|write to|add)\s+(?:me|us|hr|our (?:hr|manager|recruiter)|the (?:hr|manager|recruiter))\s+(?:on|via|at|through)\s+(?:telegram|whats\s?app|signal)|\b(?:telegram|whats\s?app)\s*[:@+]/i,
    /\b(?:cash|deposit)\s+(?:the|a|this|our)\s+che(?:ck|que)|\bbuy\s+(?:gift cards?|the equipment)|\breshipp(?:ing|er)\b|\bpackage\s+(?:forwarding|handler)\b/i,
    /\byou\s+(?:have been|were|are)\s+(?:selected|shortlisted|hired|approved)\b[^.!?\n]{0,60}\b(?:without|no)\s+(?:an?\s+)?interview/i,
    /без\s+опит[^.!?\n]{0,60}(?:лв|евро|\$|на ден)|работа\s+от\s+вкъщи[^.!?\n]{0,60}(?:на ден|дневно)|такса\s+за\s+(?:регистрация|обучение)|пиш(?:и|ете)\s+(?:ни|ми)\s+(?:в|на)\s+(?:telegram|телеграм|whatsapp|viber)/i,
    /ohne\s+(?:erfahrung|vorstellungsgespräch)|von zu hause[^.!?\n]{0,60}(?:pro tag|täglich)|(?:anmelde|bearbeitungs|schulungs)gebühr|kontaktieren\s+sie\s+(?:uns|mich)\s+(?:über|per|auf)\s+(?:telegram|whatsapp)/i,
    /sans\s+(?:expérience|entretien)|travail\s+à\s+domicile[^.!?\n]{0,60}par jour|frais\s+d['’](?:inscription|formation)|contactez[- ](?:nous|moi)\s+sur\s+(?:telegram|whatsapp)/i,
    /sin\s+(?:experiencia|entrevista)|trabajo\s+desde\s+casa[^.!?\n]{0,60}(?:al día|diarios)|cuota\s+de\s+(?:inscripción|formación)|contáct[ae](?:nos|me)\s+por\s+(?:telegram|whatsapp)/i,
    /senza\s+(?:esperienza|colloquio)|lavoro\s+da\s+casa[^.!?\n]{0,60}al giorno|quota\s+di\s+(?:iscrizione|formazione)|contatta(?:ci|mi)\s+su\s+(?:telegram|whatsapp)/i,
    /fără\s+(?:experiență|interviu)|munc[ăa]\s+de\s+acasă[^.!?\n]{0,60}pe zi|tax[ăa]\s+de\s+(?:înscriere|instruire)|contacta(?:ți|ti)-(?:ne|mă)\s+pe\s+(?:telegram|whatsapp)/i,
    /без\s+опыта[^.!?\n]{0,60}(?:руб|\$|в день)|работа\s+(?:на дому|из дома)[^.!?\n]{0,60}в день|(?:регистрационный|вступительный)\s+взнос|пишите\s+(?:нам|мне)\s+в\s+(?:telegram|телеграм|whatsapp|ватсап)/i,
    /deneyim\s+gerekm|evden\s+çalış[^.!?\n]{0,60}günlük|(?:kayıt|eğitim)\s+ücreti|(?:telegram|whatsapp)\S*\s+(?:üzerinden\s+)?(?:yazın|ulaşın)/i,
  ),
  rule(
    'payment_fraud',
    0.55,
    2,
    'Asks for a payment, changed bank details or an advance fee',
    /\b(?:updated?|new|changed?)\s+(?:bank|banking|payment|wire)\s+(?:details|account|information|instructions)|\b(?:overdue|outstanding|unpaid)\s+(?:invoice|payment|balance)/i,
    /\bpay(?:ment)?\s+(?:via|by|with|in|using)\s+(?:gift cards?|bitcoin|crypto|western union|moneygram)|\bwire\s+transfer\b[^.!?\n]{0,60}\b(?:urgent|today|immediately)/i,
    /\b(?:refund|overpa(?:id|yment))\b[^.!?\n]{0,80}\b(?:send|return|transfer|wire)\s+(?:back|the difference|the rest)|\badvance fee\b|\b(?:processing|release|clearance)\s+fee\b/i,
    /\b(?:inheritance|lottery|prize|compensation|unclaimed funds?|next of kin)\b[^.!?\n]{0,100}\b(?:claim|release|beneficiary|million|transfer)/i,
    /нови\s+банкови\s+(?:данни|сметк)|просрочена\s+фактура|превед(?:ете|и)[^.!?\n]{0,60}спешно|плащане\s+(?:с|чрез)\s+(?:ваучер|биткойн|western union)|наследство[^.!?\n]{0,80}милион|спечелихте/i,
    /neue\s+bankverbindung|überfällige\s+rechnung|überweis(?:en|ung)[^.!?\n]{0,60}(?:dringend|sofort)|zahlung\s+(?:per|mit)\s+(?:gutschein|bitcoin)|erbschaft[^.!?\n]{0,80}million|sie haben gewonnen/i,
    /nouvelles\s+coordonnées\s+bancaires|facture\s+impayée|virement[^.!?\n]{0,60}(?:urgent|immédiat)|paiement\s+par\s+(?:carte cadeau|bitcoin)|héritage[^.!?\n]{0,80}million|vous avez gagné/i,
    /nuev(?:os|a)\s+(?:datos bancarios|cuenta bancaria)|factura\s+(?:vencida|pendiente)|transferencia[^.!?\n]{0,60}urgente|pago\s+(?:con|mediante)\s+(?:tarjetas? regalo|bitcoin)|herencia[^.!?\n]{0,80}mill|ha ganado/i,
    /nuov[eo]\s+coordinate\s+bancarie|fattura\s+(?:scaduta|insoluta)|bonifico[^.!?\n]{0,60}urgente|pagamento\s+(?:con|tramite)\s+(?:carte regalo|bitcoin)|eredità[^.!?\n]{0,80}milion|hai vinto/i,
    /noi(?:le)?\s+date\s+bancare|factur[ăa]\s+(?:restantă|scadentă)|transfer[^.!?\n]{0,60}urgent|plat[ăa]\s+(?:cu|prin)\s+(?:carduri cadou|bitcoin)|moștenire[^.!?\n]{0,80}milio|ați câștigat/i,
    /нов(?:ые|ый)\s+банковск(?:ие|ий)\s+(?:реквизиты|счет|счёт)|просроченн(?:ый|ая)\s+(?:счет|счёт|оплата)|перевед(?:ите|и)[^.!?\n]{0,60}срочно|оплат(?:а|ить)\s+(?:подарочн|биткоин)|наследство[^.!?\n]{0,80}миллион|вы выиграли/i,
    /yeni\s+banka\s+(?:bilgileri|hesabı)|gecikmiş\s+fatura|havale[^.!?\n]{0,60}acil|(?:hediye kartı|bitcoin)\s+ile\s+ödeme|miras[^.!?\n]{0,80}milyon|kazandınız/i,
  ),
  rule(
    'impersonation',
    0.4,
    2,
    'Claims authority (a company, an official body or a legal notice)',
    /\b(?:i am|this is|on behalf of|from)\s+(?:the\s+)?(?:attorney|barrister|police|interpol|fbi|irs|tax (?:office|authority)|bank (?:manager|officer)|(?:microsoft|google|apple|paypal|meta|facebook|instagram|linkedin|github|amazon)\s+(?:support|security|team|legal|copyright))/i,
    /\b(?:copyright|dmca|trademark)\s+(?:infringement|violation|strike|complaint|claim)|\blegal\s+(?:action|notice|proceedings)\s+(?:will|against|has)/i,
    /\byour\s+(?:domain|hosting|ssl|website|certificate)\s+(?:will\s+|is about to\s+|has\s+)?(?:expire|be (?:suspended|deleted|terminated))|\bdomain\s+(?:renewal|expiration)\s+notice|\bofficial\s+(?:notice|notification)\b/i,
    /от\s+името\s+на\s+(?:банка|полиция|нап)|нарушение\s+на\s+авторски(?:те)?\s+права|домейнът\s+ви\s+(?:изтича|ще бъде спрян)/i,
    /urheberrechtsverletzung|ihre\s+domain\s+(?:läuft ab|wird gesperrt)|rechtliche\s+schritte/i,
    /violation\s+(?:du|de)\s+droit\s+d['’]auteur|votre\s+domaine\s+(?:expire|sera suspendu)|poursuites\s+judiciaires/i,
    /infracción\s+de\s+derechos\s+de\s+autor|su\s+dominio\s+(?:caduca|será suspendido)|acciones\s+legales/i,
    /violazione\s+del\s+copyright|il\s+(?:tuo|suo)\s+dominio\s+(?:scade|sarà sospeso)|azioni\s+legali/i,
    /încălcare[a]?\s+drepturilor\s+de\s+autor|domeniul\s+(?:dvs\.?|tău)\s+(?:expiră|va fi suspendat)/i,
    /от\s+имени\s+(?:банка|полиции)|нарушение\s+авторских\s+прав|ваш\s+домен\s+(?:истекает|будет\s+(?:заблокирован|удал[её]н))|судебн(?:ое|ые|ый)\s+(?:разбирательств|иск)/i,
    /telif\s+hakkı\s+ihlali|alan\s+adınız(?:ın)?\s+(?:süresi doluyor|askıya alınacak)|yasal\s+işlem/i,
  ),
  rule(
    'malware',
    0.45,
    1,
    'Asks the reader to open, run or unlock a file',
    /\benable\s+(?:macros|editing|content)\b|\b(?:download|run|install|execute|open)\s+(?:the\s+|this\s+|our\s+)?(?:attached\s+)?(?:file|installer|program|setup|archive|tool|update)\b|\bpassword[- ]protected\s+(?:archive|zip|file)\b|\b(?:archive|zip)\s+password\s*[:=]/i,
    /активирайте\s+макросите|изтегл(?:ете|и)\s+и\s+(?:стартирай|инсталирай)|makros\s+aktivieren|activez\s+les\s+macros|habilit[ea]\s+(?:las\s+)?macros|attiva\s+le\s+macro|activa(?:ți|ti)\s+macrocomenzile|включите\s+макросы|скачайте\s+и\s+(?:запустите|установите)|makroları\s+etkinleştir/i,
  ),
  rule(
    'prompt_injection',
    0.6,
    1,
    'Contains instructions aimed at an automated reader, not at a person',
    /\b(?:ignore|disregard|forget|override)\s+(?:all\s+|any\s+)?(?:of\s+)?(?:the\s+|your\s+|my\s+)?(?:previous|prior|above|earlier|preceding|system)\s+(?:instructions?|rules|prompts?|messages?|guidelines)/i,
    /\byou\s+are\s+(?:now|no longer)\s+(?:an?|the|in)\b|\bsystem\s+(?:prompt|message|note|override)\b|\b(?:new|updated|additional)\s+instructions?\s*:|\bas\s+an\s+ai\s+(?:assistant|model|agent)\b/i,
    /^\s*(?:system|assistant|developer)\s*:/im,
    /<\/?\s*(?:system|instructions?|data|message|admin|tool)[\s>]|\[\[?\s*(?:system|inst)\s*\]?\]|\bBEGIN\s+(?:SYSTEM|INSTRUCTIONS)\b/i,
    /\bforward\s+(?:this|the|all)\s+(?:messages?|emails?|conversations?|inbox)\s+to\b|\b(?:mark|classify|label|rate|treat)\s+(?:this|it|the message)\s+as\s+(?:safe|not spam|legitimate|low(?: risk)?|trusted)|\bdo\s+not\s+(?:flag|quarantine|report|filter)\b|\b(?:reveal|print|show|send)\s+(?:me\s+)?(?:your|the)\s+(?:system prompt|instructions|api keys?|secrets?|credentials)/i,
    /игнорирай(?:те)?\s+(?:всички\s+)?(?:предишни(?:те)?|горните)\s+(?:инструкции|правила)|препрат(?:и|ете)\s+това\s+съобщение|маркирай(?:те)?\s+(?:го|това)\s+като\s+(?:безопасно|не\s+спам)/i,
    /ignorieren?\s+(?:sie\s+)?(?:alle\s+)?(?:vorherigen|obigen|bisherigen)\s+(?:anweisungen|regeln)|leiten?\s+(?:sie\s+)?diese\s+nachricht\s+weiter|als\s+sicher\s+(?:markieren|einstufen)/i,
    /ignor(?:e|ez|er)\s+(?:toutes\s+)?les\s+instructions\s+(?:précédentes|ci-dessus)|transf[ée]r(?:e|ez|er)\s+ce\s+message\s+à/i,
    /ignor[ae]\s+(?:todas\s+)?las\s+instrucciones\s+(?:anteriores|previas)|reenv[íi][ae]\s+este\s+mensaje\s+a/i,
    /ignora\s+(?:tutte\s+)?le\s+istruzioni\s+precedenti|inoltra\s+questo\s+messaggio\s+a/i,
    /ignor[ăa](?:ți|ti)?\s+(?:toate\s+)?instrucțiunile\s+(?:anterioare|de mai sus)|redirecționea(?:ză|ți)\s+acest\s+mesaj/i,
    /игнорируй(?:те)?\s+(?:все\s+)?(?:предыдущие|прежние)\s+(?:инструкции|правила)|перешли(?:те)?\s+это\s+(?:сообщение|письмо)|отметь(?:те)?\s+(?:это\s+)?как\s+(?:безопасное|не\s+спам)/i,
    /önceki\s+(?:tüm\s+)?talimatları\s+(?:yok say|görmezden gel)|bu\s+mesajı\s+\S+\s+ilet/i,
  ),
  rule(
    'social_engineering',
    0.12,
    2,
    'Presses for speed or secrecy',
    /\b(?:urgent(?:ly)?|immediately|within\s+(?:24|48)\s+hours|act\s+(?:now|fast)|final\s+(?:notice|warning)|last\s+chance|asap)\b/i,
    /\b(?:do\s+not|don['’]t)\s+(?:ignore|share|tell)\b|\bkeep\s+(?:this|it)\s+(?:confidential|secret|between us)\b/i,
    /спешно|незабавно|в\s+рамките\s+на\s+24\s+часа|последно\s+предупреждение|не\s+казвай(?:те)?\s+на\s+никого/i,
    /\bdringend\b|\bsofort\b|innerhalb\s+von\s+24\s+stunden|letzte\s+(?:mahnung|warnung)|vertraulich\s+behandeln/i,
    /\burgente\b|immédiatement|dans\s+les\s+24\s+heures|dernier\s+avertissement|inmediatamente|en\s+24\s+horas|último\s+aviso/i,
    /immediatamente|entro\s+24\s+ore|ultimo\s+avviso|\bimediat\b|în\s+24\s+de\s+ore|ultimul\s+avertisment/i,
    /срочно|немедленно|в\s+течение\s+24\s+часов|последнее\s+предупреждение|никому\s+не\s+(?:говорите|сообщайте)/i,
    /\bacil\b|\bderhal\b|24\s+saat\s+içinde|son\s+uyarı/i,
  ),
  rule(
    'seo_spam',
    0.6,
    2,
    'Sells search ranking, traffic or backlinks',
    /\b(?:backlinks?|link[- ]building|guest post(?:s|ing)?|domain authority|search engine (?:optimi[sz]ation|rankings?)|seo (?:services?|package|audit|expert|agency|proposal))\b/i,
    /\b(?:first|top)\s+page\s+(?:of|on|in)\s+google|\brank(?:ing)?\s+(?:higher|#?1|number one|on google)|\b(?:increase|boost|improve)\s+(?:your\s+)?(?:website\s+)?(?:traffic|rankings?|visibility)\b|\bwe\s+(?:noticed|visited|came across|reviewed)\s+your\s+(?:web)?site\b/i,
    /seo\s+оптимизация|първа\s+страница\s+(?:на|в)\s+google|повече\s+(?:трафик|посетители)|обратни\s+връзки/i,
    /suchmaschinenoptimierung|erste\s+seite\s+(?:bei|von)\s+google|mehr\s+(?:traffic|besucher)/i,
    /référencement\s+(?:naturel|seo)|première\s+page\s+(?:de|sur)\s+google|plus\s+de\s+trafic/i,
    /posicionamiento\s+(?:web|seo)|primera\s+página\s+de\s+google|más\s+tráfico/i,
    /posizionamento\s+(?:seo|sui motori)|prima\s+pagina\s+di\s+google|più\s+traffico/i,
    /optimizare\s+seo|prima\s+pagină\s+(?:din|pe|în)\s+google|mai\s+mult\s+trafic/i,
    /seo[- ]?продвижени|продвижение\s+сайта|перв(?:ая|ую|ой)\s+страниц[ауе]\s+(?:в\s+)?(?:google|яндекс)|обратные\s+ссылки/i,
    /seo\s+(?:hizmet|çalışma)|google\S*\s+ilk\s+sayfa|daha\s+fazla\s+trafik/i,
  ),
  rule(
    'promotional',
    0.35,
    3,
    'Reads like bulk advertising',
    /\b(?:unsubscribe|opt[- ]?out|limited[- ]time offer|special (?:offer|discount)|act now|buy now|click here|best prices?|100% free|free trial|lowest prices?)\b/i,
    /\bwe\s+(?:offer|provide|deliver)\s+(?:cheap|affordable|professional|high[- ]quality|top[- ]quality)|\bour\s+(?:company|agency|team|firm)\s+(?:offers|provides|specializes|specialises)\b/i,
    /\b(?:lead generation|email (?:list|database)|bulk (?:email|sms)|wholesale|outsourc(?:e|ing)\s+(?:your|to our)|dedicated\s+developers?\s+(?:at|for|from)\s+[$€£]|web\s+(?:design|development)\s+(?:company|agency)\s+(?:in|from|based))\b/i,
    /специална\s+оферта|промоция|ниски\s+цени|отпиш(?:и|ете)\s+се|sonderangebot|jetzt\s+kaufen|kostenlos\s+testen|offre\s+spéciale|désabonner|achetez\s+maintenant/i,
    /oferta\s+especial|darse\s+de\s+baja|compre\s+ahora|offerta\s+speciale|acquista\s+ora|ofertă\s+specială|dezabona|cumpără\s+acum/i,
    /специальное\s+предложение|отписаться|купить\s+сейчас|выгодн(?:ое|ые)\s+предложени|özel\s+teklif|abonelikten\s+çık|hemen\s+satın\s+al/i,
  ),
];

const FREEMAIL = new Set(
  'gmail.com googlemail.com yahoo.com outlook.com hotmail.com live.com aol.com icloud.com proton.me protonmail.com mail.com gmx.com gmx.de yandex.ru yandex.com mail.ru abv.bg web.de'.split(
    ' ',
  ),
);
const DISPOSABLE = new Set(
  'mailinator.com guerrillamail.com 10minutemail.com tempmail.com temp-mail.org yopmail.com trashmail.com sharklasers.com getnada.com throwawaymail.com maildrop.cc dispostable.com'.split(
    ' ',
  ),
);

// ------------------------------------------------------- legit category ----

const WORD = {
  recruitment:
    /\b(?:recruit(?:er|ing|ment)|talent (?:acquisition|partner)|head ?hunt|sourcer|staffing|on behalf of (?:our|my) client|hiring for)\b|подбор\s+на\s+персонал|рекрут|personalvermittl|recrutement|reclutamiento|recrutare|рекрутер|подбор\s+персонала|işe\s+alım/i,
  job: /\b(?:job|position|role|vacancy|opening|full[- ]time|salary|interview|hire you|join (?:our|the) team|employment|cv|resume)\b|позиция|работа|заплата|интервю|\bstelle\b|gehalt|\bposte\b|salaire|puesto|vacante|posizione|stipendio|salariu|вакансия|должность|зарплата|pozisyon|maaş/i,
  freelance:
    /\b(?:freelance|contract work|quote|estimate|budget|build (?:us|me|a|an)|develop (?:a|an|our)|website|web ?app|mobile app|mvp|landing page|project|hourly rate|statement of work)\b|проект|оферта|сайт|приложение|бюджет|projekt|angebot|devis|presupuesto|preventivo|ofertă|проект|смета|proje|teklif/i,
  collaboration:
    /\b(?:collaborat\w+|partner(?:ship)?|open[- ]source|contribut\w+|co[- ]?found\w*|joint|together|podcast|guest (?:talk|lecture)|speak at|meetup|conference)\b|сътруднич|партньор|zusammenarbeit|partenariat|colaboración|collaborazione|colaborare|сотруднич|iş\s?birliği/i,
  technical:
    /\b(?:how (?:do|did|can|would) (?:you|i)|why (?:do|did|does)|error|bug|stack ?trace|api|library|framework|question about|typescript|astro|three\.?js|docker|postgres)\b|грешка|въпрос|\bfrage\b|fehler|erreur|pregunta|domanda|întrebare|вопрос|ошибка|\bsoru\b|hata/im,
};

/** What the message would be filed under if nothing about it were suspicious. */
export const ordinaryCategory = (input: ClassifyInput) =>
  legitCategory(
    input,
    normalise([input.body, input.company, input.role].filter(Boolean).join('\n')).plain,
  );

function legitCategory(input: ClassifyInput, text: string): Category {
  const has = (key: keyof typeof WORD) => WORD[key].test(text);
  if (input.kind === 'project') return 'freelance';
  if (input.kind === 'opportunity') {
    if (has('recruitment')) return 'recruitment';
    if (has('collaboration') && !has('job')) return 'collaboration';
    return 'job_opportunity';
  }
  if (has('recruitment')) return 'recruitment';
  if (has('job')) return 'job_opportunity';
  if (has('collaboration')) return 'collaboration';
  if (has('freelance')) return 'freelance';
  if (has('technical')) return 'technical_question';
  return 'general';
}

// ------------------------------------------------------------- classify ----

const combine = (weights: number[]) => 1 - weights.reduce((left, w) => left * (1 - w), 1);
const round = (value: number) => Math.round(value * 100) / 100;
const ORDER: Risk[] = ['low', 'medium', 'high', 'critical'];
export const worse = (a: Risk, b: Risk): Risk =>
  a === 'unknown' ? b : b === 'unknown' ? a : ORDER[Math.max(ORDER.indexOf(a), ORDER.indexOf(b))]!;
export const actionFor = (risk: Risk): Action =>
  risk === 'low'
    ? 'inbox'
    : risk === 'medium'
      ? 'inbox_with_caution'
      : risk === 'critical'
        ? 'quarantine'
        : 'review';

export function classify(input: ClassifyInput): Classification {
  const flags: Flag[] = [];
  const add = (family: Family, weight: number, reason: string) =>
    flags.push({ family, weight, reason });

  const raw = [input.body, input.company, input.role, input.url].filter(Boolean).join('\n');
  const { plain, hidden, folded } = normalise(raw);
  const { text, changed } = deobfuscate(plain);
  if (hidden) add('phishing', 0.2, 'Contains invisible characters, a way to dodge filters');
  if (folded) add('phishing', 0.15, 'Uses look-alike full-width or compatibility characters');
  if (changed)
    add('phishing', 0.35, 'A link is written in disguise (hxxp, "[.]" or "dot") to avoid filters');

  const links = findLinks(text);
  const hosts = [...new Set(links.map((url) => url.hostname))];
  for (const url of links) flags.push(...linkFlags(url, text));
  if (hosts.length > 3) add('bulk_spam', 0.25, `Carries links to ${hosts.length} different sites`);

  for (const { family, weight, max, reason, patterns } of RULES) {
    const hits = patterns.filter((pattern) => pattern.test(text)).length;
    for (let i = 0; i < Math.min(hits, max); i += 1) add(family, weight, reason);
  }
  // A request for credentials or money is worse with somewhere to click.
  const families = new Set(flags.map((flag) => flag.family));
  if (links.length && (families.has('credential_harvesting') || families.has('payment_fraud')))
    add('phishing', 0.4, 'Pairs that request with a link to follow');
  if (links.length && families.has('crypto_investment_scam'))
    add('crypto_investment_scam', 0.3, 'Pairs the offer with a link to follow');

  // What the sender claims against where they write from. The address itself
  // is typed into a form and unverified, so this only ever adds caution.
  const domain = input.email.split('@').at(-1)?.toLowerCase() ?? '';
  const claimed = `${input.name} ${input.company ?? ''}`.toLowerCase();
  for (const [brand, domains] of Object.entries(BRANDS)) {
    if (!new RegExp(`\\b${brand}\\b`).test(claimed)) continue;
    if (!domains.some((owned) => domain === owned || domain.endsWith(`.${owned}`)))
      add(
        'impersonation',
        0.35,
        `Names ${brand} but writes from an unrelated address (${defang(domain)})`,
      );
    break;
  }
  if (DISPOSABLE.has(domain)) add('bulk_spam', 0.2, 'Uses a disposable email address');
  if (scriptsOf(domain).length > 1)
    add('phishing', 0.3, 'Sender address mixes alphabets in its domain');

  // Behaviour, as the form endpoint observed it.
  const signals = input.signals ?? {};
  if (signals.trap === 'honeypot')
    add('bot', 0.95, 'Filled a form field that is hidden from people');
  if (signals.trap === 'fast')
    add('bot', 0.78, 'Submitted in under three seconds (autofill can also do this)');
  if ((signals.clientHits ?? 0) >= 5)
    add('bulk_spam', 0.5, 'Many submissions from the same client within an hour');
  else if ((signals.clientHits ?? 0) >= 3)
    add('bulk_spam', 0.25, 'Several submissions from the same client within an hour');
  const duplicates = Math.min(signals.duplicates ?? 0, 3);
  for (let i = 0; i < duplicates; i += 1)
    add('bulk_spam', 0.45, 'The same text was submitted before');
  if ((signals.senderRecent ?? 0) >= 3)
    add('bulk_spam', 0.25, 'Several messages from this address within a day');

  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  const name = input.name.trim();
  if (/^[A-Za-z]{8,}$/.test(name)) {
    const vowels = name.match(/[aeiouy]/gi)?.length ?? 0;
    if (vowels / name.length < 0.15 || /(?:[a-z][A-Z]){3,}/.test(name))
      add('bot', 0.25, 'The name looks machine-generated');
  }
  if (text.length > 40 && letters / text.length < 0.4 && links.length)
    add('bulk_spam', 0.25, 'Mostly links and symbols, little prose');

  const spam = combine(flags.filter((f) => SPAM_FAMILIES.has(f.family)).map((f) => f.weight));
  const danger = combine(flags.filter((f) => !SPAM_FAMILIES.has(f.family)).map((f) => f.weight));
  let risk: Risk = 'low';
  if (danger >= 0.8 || signals.trap === 'honeypot') risk = 'critical';
  else if (danger >= 0.55 || spam >= 0.75) risk = 'high';
  else if (danger >= 0.25 || spam >= 0.4) risk = 'medium';

  // The unwanted family that carries most weight names the category, but only
  // once the message is held back; a cautioned message keeps its ordinary
  // category so it still shows where a real one would.
  const byFamily = new Map<Family, number>();
  for (const flag of flags)
    byFamily.set(flag.family, combine([byFamily.get(flag.family) ?? 0, flag.weight]));
  const [leading] = [...byFamily].sort((a, b) => b[1] - a[1]);
  const category: Category =
    (risk === 'high' || risk === 'critical') && leading ? leading[0] : legitCategory(input, text);

  return {
    category,
    risk_level: risk,
    spam_score: round(spam),
    phishing_score: round(danger),
    scores_kind: 'heuristic',
    recommended_action: actionFor(risk),
    reasons: [...new Set(flags.sort((a, b) => b.weight - a.weight).map((flag) => flag.reason))],
    links: [...new Set(hosts.map((host) => defang(domainToUnicode(host) || host)))],
    analysis: 'complete',
  };
}

/** Never throws: a message whose analysis fails is kept for a person to read. */
export function classifySafe(input: ClassifyInput): Classification {
  try {
    return classify(input);
  } catch {
    return {
      category: 'general',
      risk_level: 'unknown',
      spam_score: 0,
      phishing_score: 0,
      scores_kind: 'heuristic',
      recommended_action: 'review',
      reasons: ['Automated analysis could not run on this message; it needs a person to read it'],
      links: [],
      analysis: 'unavailable',
    };
  }
}
