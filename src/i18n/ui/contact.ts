import type { L } from '@/i18n';

/**
 * The contact finale (footer and /contact page), its copy buttons and the
 * footer baseline.
 */
export const contact = {
  label: { en: 'Contact', bg: 'Контакт' },
  /** Rendered as `{lead} <em>{em}</em>`. */
  statement: {
    lead: { en: 'Tell me what has to work,', bg: 'Кажете ми какво трябва да работи\u00a0–' },
    em: { en: 'and what must never happen.', bg: 'и какво не бива да се случи никога.' },
  },
  support: {
    en: 'I put the second list in code and tests.',
    bg: 'Втория списък превръщам в код и тестове.',
  },
  copyEmail: { en: 'Copy email address', bg: 'Копирайте имейла' },
  copyEmailAlt: { en: 'Copy second email address', bg: 'Копирайте втория имейл' },
  /** Visually hidden before the second address. */
  emailAlt: { en: 'Second email: ', bg: 'Втори имейл: ' },
  copyPhone: { en: 'Copy phone number', bg: 'Копирайте телефона' },
  /** Visually hidden verb before "WhatsApp". */
  whatsappPrefix: { en: 'Message on ', bg: 'Пишете в ' },
  copyWhatsapp: { en: 'Copy WhatsApp number', bg: 'Копирайте WhatsApp номера' },
  qrShow: { en: 'QR', bg: 'QR' },
  qrLabel: { en: 'Show WhatsApp QR code', bg: 'Покажете QR код за WhatsApp' },
  qrHideLabel: { en: 'Hide WhatsApp QR code', bg: 'Скрийте QR кода за WhatsApp' },
  qrCaption: {
    en: 'Scan with your phone to message on WhatsApp',
    bg: 'Сканирайте с телефона, за да пишете в WhatsApp',
  },
  qrAlt: {
    en: 'QR code opening WhatsApp chat with Nikolay Georgiev',
    bg: 'QR код за чат в WhatsApp с Николай Георгиев',
  },
  /** Personal profiles, a step down from the professional links. */
  elsewhere: { en: 'Elsewhere', bg: 'Още профили' },
  /** Visually hidden before the number. */
  phone: { en: 'Phone: ', bg: 'Телефон: ' },
  /** Muted after "CV" in the channel rail. */
  cvMeta: { en: 'PDF', bg: 'PDF' },
  facts: {
    // "във": the value is "Варна, България", and the pair reads as one phrase.
    based: { en: 'Based in', bg: 'Живея във' },
    time: { en: 'Local time', bg: 'Местно време' },
    availability: { en: 'Availability', bg: 'На разположение' },
    languages: { en: 'Languages', bg: 'Езици' },
  },
  workingLanguages: { en: 'English, Bulgarian', bg: 'Английски, български' },
  baseline: {
    en: 'Built with Astro and TypeScript.',
    bg: 'Направен с Astro и TypeScript.',
  },
  /** CopyButton: visible states and the live-region messages. */
  copy: {
    idle: { en: 'Copy', bg: 'Копирайте' },
    done: { en: 'Copied', bg: 'Копирано' },
    failed: { en: 'Failed', bg: 'Неуспешно' },
    doneMessage: { en: 'Copied to clipboard', bg: 'Копирано в клипборда' },
    failedMessage: {
      en: 'Copy failed. Select the text and copy it manually.',
      bg: 'Неуспешно копиране. Маркирайте текста и го копирайте ръчно.',
    },
  },
} as const satisfies Record<string, L | Record<string, L>>;
