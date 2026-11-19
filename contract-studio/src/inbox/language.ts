// Which language a message is written in, from the text alone: script first,
// then function words and a few telling letters. Pure, no dependencies. It
// names the nine languages the inbox is expected to meet, a handful of others
// by script, and `und` when the text does not say.
//
// ponytail: word lists, not a statistical model. Short texts, transliterated
// Bulgarian and languages outside the lists come back `und` or low-confidence;
// the optional AI pass (ai.ts) may then name the language.

export type Detected = {
  /** ISO 639-1 code, or `und`. */
  language: string;
  /** 0 to 1. A ranking aid, not a probability. */
  confidence: number;
  low_confidence: boolean;
  /** Every language holding a real share of the text, the main one first. */
  mixed: string[];
};

const WORDS: Record<string, string> = {
  en: 'the and to of a in is that for it with as was on are be this have from or by not but what we you your my our can will would about am an i if they their there has had do does please hello hi thanks thank regards looking project team role position',
  de: 'der die das und ist nicht ich sie wir mit für auf ein eine einen dem den des zu von im auch sich bei oder aber wie wenn dass sind haben wird werden kann können ihre ihr uns über nach hallo danke vielen grüße sehr geehrter freundlichen suchen wäre',
  fr: 'le la les des et est un une du en que qui dans pour pas je nous vous ne sur au avec ce cette sont être avoir mais ou votre notre mes bonjour merci cordialement très je suis aux par plus serait recherchons',
  es: 'el la los las de que y en un una es por con para no se su al lo como más pero sus le ya o este sí porque esta entre cuando muy sin sobre también me hasta hay donde quien hola gracias saludos estoy somos nuestro usted buscamos',
  it: 'il lo la i gli le di che e un una è per con non in si da del della dei sono come ma più anche su mi ci questo questa nel alla ho abbiamo siamo vostro nostro ciao buongiorno grazie saluti cordiali sarebbe cerchiamo',
  ro: 'și este în să la cu de pe un o nu care pentru se din mai sunt ca dar sau că am fi ce acest această noi voi lui prin după foarte bună ziua mulțumesc salut vă dumneavoastră avem suntem căutăm',
  tr: 've bir bu için ile de da ne gibi çok daha en ben biz siz olarak var yok ama veya ya değil mi mı sonra kadar olan iş merhaba teşekkürler selam saygılarımla sizin bizim proje hakkında istiyoruz arıyoruz',
  bg: 'и на за се от да е че с в по това като са не със към или но ще съм сме ми си бих искам имам вие ние може много здравейте благодаря поздрави който която което те ни ви ако още само след при бъде търсим',
  ru: 'и в не на что я с как это по но вы мы к у же за бы от для или если есть был была было очень здравствуйте спасибо хочу могу меня вас нас который которая они так все его её только уже привет ищем',
};

// Letters one language uses and its neighbours do not; each sighting counts.
const LETTERS: Record<string, RegExp> = {
  de: /[äöüß]/g,
  fr: /[çœêèàùâîôû]/g,
  es: /[ñ¿¡áíóú]/g,
  it: /[àèìòù]/g,
  ro: /[ăâîșțşţ]/g,
  tr: /[şğıİ]/g,
  bg: /[ъщ]/g,
  ru: /[ыэё]/g,
};

const SCRIPTS: [string, RegExp][] = [
  ['el', /\p{Script=Greek}/gu],
  ['ar', /\p{Script=Arabic}/gu],
  ['he', /\p{Script=Hebrew}/gu],
  ['ja', /[\p{Script=Hiragana}\p{Script=Katakana}]/gu],
  ['ko', /\p{Script=Hangul}/gu],
  ['zh', /\p{Script=Han}/gu],
];

const LEXICON = new Map<string, Set<string>>(
  Object.entries(WORDS).map(([lang, words]) => [lang, new Set(words.split(' '))]),
);
const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

/** Links, addresses, code and numbers say nothing about the language. */
const strip = (text: string) =>
  text
    .replace(/```[\s\S]*?```|`[^`\n]*`/g, ' ')
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, ' ')
    // Anchored at the start of a word and never crossing an "@", so a wall of
    // "a@a@a@…" costs one pass, not one pass per character.
    .replace(/(?<![^\s@])[^\s@]+@[^\s@]+\.[^\s@]+/g, ' ')
    .replace(/\d+/g, ' ');

function score(text: string) {
  const lower = strip(text).toLowerCase();
  const tokens = lower.match(/[\p{L}]+(?:['’][\p{L}]+)?/gu) ?? [];
  const cyrillic = count(lower, /\p{Script=Cyrillic}/gu);
  const latin = count(lower, /\p{Script=Latin}/gu);
  const scores = new Map<string, number>();
  for (const [lang, words] of LEXICON) {
    let hits = 0;
    for (const token of tokens) if (words.has(token)) hits += 1;
    const letters = LETTERS[lang] ? count(lower, LETTERS[lang]) : 0;
    scores.set(lang, hits + Math.min(letters, 6) * 0.5);
  }
  // Ukrainian shares Russian's words here; its own letters settle it.
  const ukrainian = count(lower, /[іїєґ]/g);
  if (ukrainian >= 2) scores.set('uk', (scores.get('ru') ?? 0) + ukrainian);
  // A language cannot be written in the other script.
  for (const lang of scores.keys()) {
    const isCyrillic = lang === 'bg' || lang === 'ru' || lang === 'uk';
    if (isCyrillic ? cyrillic === 0 : latin === 0) scores.set(lang, 0);
    else if (isCyrillic ? cyrillic < latin / 4 : latin < cyrillic / 4)
      scores.set(lang, (scores.get(lang) ?? 0) * 0.25);
  }
  return { tokens, scores, lower };
}

function pick(text: string): { language: string; confidence: number; tokens: number } {
  const { tokens, scores, lower } = score(text);
  const letters = count(lower, /\p{L}/gu);
  if (letters < 3) return { language: 'und', confidence: 0, tokens: 0 };
  for (const [lang, pattern] of SCRIPTS) {
    const share = count(lower, pattern) / letters;
    if (share > 0.4) return { language: lang, confidence: Math.min(0.9, share), tokens: letters };
  }
  const ranked = [...scores].sort((a, b) => b[1] - a[1]);
  const [best, top] = ranked[0] ?? ['und', 0];
  const second = ranked[1]?.[1] ?? 0;
  if (top < 1.5) return { language: 'und', confidence: 0, tokens: tokens.length };
  const margin = (top - second) / top;
  const coverage = Math.min(1, top / Math.max(3, tokens.length * 0.25));
  const length = Math.min(1, tokens.length / 8);
  return {
    language: best,
    confidence: Math.round(margin * coverage * length * 100) / 100,
    tokens: tokens.length,
  };
}

export function detectLanguage(text: string): Detected {
  const whole = pick(text);
  // Sentence by sentence: a second language that carries a quarter of the
  // words is part of the message, not noise.
  const weight = new Map<string, number>();
  for (const part of text.split(/(?<=[.!?…])\s+|\n+/)) {
    const found = pick(part);
    if (found.language !== 'und' && found.tokens >= 3 && found.confidence >= 0.3)
      weight.set(found.language, (weight.get(found.language) ?? 0) + found.tokens);
  }
  const total = [...weight.values()].reduce((sum, n) => sum + n, 0);
  const shares = [...weight].filter(([, n]) => n / total >= 0.25).sort((a, b) => b[1] - a[1]);
  const mixed = shares.length > 1 ? shares.map(([lang]) => lang) : [];
  const language = mixed[0] ?? whole.language;
  // The whole text's margin is thin exactly when it is mixed: rate the main part instead.
  const confidence = mixed.length
    ? Math.min(0.6, Math.round(((shares[0]?.[1] ?? 0) / total) * 100) / 100)
    : whole.confidence;
  return {
    language,
    confidence,
    low_confidence: language === 'und' || confidence < 0.45,
    mixed,
  };
}

export const LANGUAGE_NAMES: Record<string, string> = {
  bg: 'Bulgarian',
  en: 'English',
  de: 'German',
  fr: 'French',
  es: 'Spanish',
  it: 'Italian',
  ro: 'Romanian',
  ru: 'Russian',
  tr: 'Turkish',
  uk: 'Ukrainian',
  el: 'Greek',
  ar: 'Arabic',
  he: 'Hebrew',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese',
  und: 'Undetermined',
};
export const languageName = (code: string) => LANGUAGE_NAMES[code] ?? code;
